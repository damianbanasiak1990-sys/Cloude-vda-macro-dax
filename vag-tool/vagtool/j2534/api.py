"""Cienka nakładka ctypes na J2534-1 04.04 (smj2534.dll).

`Device` i `Channel` to jedyny interfejs, z którego korzystają protokoły.
Tę samą powierzchnię implementuje `simulator.SimDevice`.
"""
from __future__ import annotations

import ctypes as C
import struct
import sys
import time
from dataclasses import dataclass

from . import constants as K

U32 = C.c_uint32  # `unsigned long` w Win32 ma zawsze 4 bajty


class J2534Error(Exception):
    def __init__(self, func: str, code: int, detail: str = ""):
        self.code = code
        name = K.ERRORS.get(code, f"0x{code:02X}")
        super().__init__(f"{func}: {name}" + (f" - {detail}" if detail else ""))


@dataclass
class Msg:
    data: bytes
    rx_status: int = 0
    timestamp: int = 0


class PASSTHRU_MSG(C.Structure):
    _fields_ = [("ProtocolID", U32), ("RxStatus", U32), ("TxFlags", U32), ("Timestamp", U32),
                ("DataSize", U32), ("ExtraDataIndex", U32), ("Data", C.c_ubyte * 4128)]


class SCONFIG(C.Structure):
    _fields_ = [("Parameter", U32), ("Value", U32)]


class SCONFIG_LIST(C.Structure):
    _fields_ = [("NumOfParams", U32), ("ConfigPtr", C.POINTER(SCONFIG))]


class SBYTE_ARRAY(C.Structure):
    _fields_ = [("NumOfBytes", U32), ("BytePtr", C.POINTER(C.c_ubyte))]


def _msg(protocol: int, data: bytes, flags: int = 0) -> PASSTHRU_MSG:
    m = PASSTHRU_MSG(ProtocolID=protocol, TxFlags=flags, DataSize=len(data))
    C.memmove(m.Data, data, len(data))
    return m


class Device:
    def __init__(self, dll_path: str):
        if sys.platform != "win32":
            raise OSError("Sterownik J2534 działa tylko w Windows. Użyj trybu DEMO.")
        if struct.calcsize("P") != 4:
            raise OSError("smj2534.dll jest 32-bitowy, a ten Python ma 64 bity. "
                          "Zainstaluj 32-bitowego Pythona i uruchom: py -3-32 run.py")
        self.dll = C.WinDLL(dll_path)
        self.name = dll_path
        self.id = U32()
        self._call("PassThruOpen", None, C.byref(self.id))

    def _call(self, func: str, *args, ok: tuple[int, ...] = ()) -> int:
        code = getattr(self.dll, func)(*args) & 0xFFFFFFFF
        if code != K.STATUS_NOERROR and code not in ok:
            buf = C.create_string_buffer(80)
            self.dll.PassThruGetLastError(buf)
            raise J2534Error(func, code, buf.value.decode("latin1"))
        return code

    def version(self) -> dict[str, str]:
        fw, dll, api = (C.create_string_buffer(80) for _ in range(3))
        self._call("PassThruReadVersion", self.id, fw, dll, api)
        return {"firmware": fw.value.decode("latin1"), "dll": dll.value.decode("latin1"),
                "api": api.value.decode("latin1")}

    def voltage(self) -> float:
        """Napięcie na pinie 16 OBD [V]."""
        mv = U32()
        self._call("PassThruIoctl", self.id, U32(K.READ_VBATT), None, C.byref(mv))
        return mv.value / 1000.0

    def connect(self, protocol: int, baud: int, flags: int = 0) -> "Channel":
        cid = U32()
        self._call("PassThruConnect", self.id, U32(protocol), U32(flags), U32(baud), C.byref(cid))
        return Channel(self, cid.value, protocol)

    def close(self) -> None:
        self._call("PassThruClose", self.id, ok=(0x08,))


class Channel:
    def __init__(self, dev: Device, cid: int, protocol: int):
        self.dev, self.id, self.protocol = dev, U32(cid), protocol

    def set_config(self, params: dict[int, int]) -> None:
        arr = (SCONFIG * len(params))(*[SCONFIG(p, v) for p, v in params.items()])
        lst = SCONFIG_LIST(len(params), arr)
        self.dev._call("PassThruIoctl", self.id, U32(K.SET_CONFIG), C.byref(lst), None)

    def add_filter(self, kind: int, mask: bytes, pattern: bytes, flow: bytes | None = None,
                   flags: int = 0) -> int:
        fid = U32()
        m, p = _msg(self.protocol, mask, flags), _msg(self.protocol, pattern, flags)
        f = _msg(self.protocol, flow, flags) if flow is not None else None
        self.dev._call("PassThruStartMsgFilter", self.id, U32(kind), C.byref(m), C.byref(p),
                       C.byref(f) if f is not None else None, C.byref(fid))
        return fid.value

    def remove_filter(self, fid: int) -> None:
        self.dev._call("PassThruStopMsgFilter", self.id, U32(fid))

    def write(self, data: bytes, flags: int = 0, timeout_ms: int = 1000) -> None:
        m, n = _msg(self.protocol, data, flags), U32(1)
        self.dev._call("PassThruWriteMsgs", self.id, C.byref(m), C.byref(n), U32(timeout_ms))

    def read(self, timeout_ms: int) -> Msg | None:
        """Jedna wiadomość z magistrali albo None. Potwierdzenia nadawania są pomijane."""
        end = time.monotonic() + timeout_ms / 1000
        while True:
            left = max(0, int((end - time.monotonic()) * 1000))
            m, n = PASSTHRU_MSG(ProtocolID=self.protocol), U32(1)
            code = self.dev._call("PassThruReadMsgs", self.id, C.byref(m), C.byref(n), U32(left),
                                  ok=(K.ERR_TIMEOUT, K.ERR_BUFFER_EMPTY))
            noise = K.TX_MSG_TYPE | K.START_OF_MESSAGE | K.TX_INDICATION
            if code == 0 and n.value and not m.RxStatus & noise:
                return Msg(bytes(m.Data[:m.DataSize]), m.RxStatus, m.Timestamp)
            if time.monotonic() >= end:
                return None

    def clear_rx(self) -> None:
        self.dev._call("PassThruIoctl", self.id, U32(K.CLEAR_RX_BUFFER), None, None)

    def five_baud_init(self, address: int) -> bytes:
        tx, rx = (C.c_ubyte * 1)(address), (C.c_ubyte * 2)()
        i, o = SBYTE_ARRAY(1, tx), SBYTE_ARRAY(2, rx)
        self.dev._call("PassThruIoctl", self.id, U32(K.FIVE_BAUD_INIT), C.byref(i), C.byref(o))
        return bytes(rx)

    def fast_init(self, start_msg: bytes) -> bytes:
        i, o = _msg(self.protocol, start_msg), PASSTHRU_MSG()
        self.dev._call("PassThruIoctl", self.id, U32(K.FAST_INIT), C.byref(i), C.byref(o))
        return bytes(o.Data[:o.DataSize])

    def close(self) -> None:
        self.dev._call("PassThruDisconnect", self.id)
