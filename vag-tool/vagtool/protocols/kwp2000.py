"""KWP2000: transport ISO 14230 po K-Line oraz klient usług (wspólny z TP 2.0)."""
from __future__ import annotations

from ..j2534 import constants as K
from ..j2534.api import J2534Error
from .base import NoResponse, ProtocolError, service_request


class KLineTransport:
    """Ramki ISO 14230. Sumę kontrolną i czasy P1-P4 obsługuje interfejs."""

    def __init__(self, dev, address: int, init: str = "slow", baud: int = 10400):
        self.target = address
        self.header = 3
        self.ch = dev.connect(K.ISO14230, baud)
        try:
            self.ch.set_config({K.LOOPBACK: 0})
            self.ch.add_filter(K.PASS_FILTER, b"\x00", b"\x00")
            try:
                if init == "slow":
                    self.ch.set_config({K.FIVE_BAUD_MOD: K.FIVE_BAUD_MOD_ISO9141_2})
                    kb = self.ch.five_baud_init(address)
                else:
                    self.ch.set_config({K.TIDLE: 300, K.TINIL: 25, K.TWUP: 50})
                    rsp = self._unframe(self.ch.fast_init(bytes((0x81, address, 0xF1, 0x81))))
                    if not rsp or rsp[0] != 0xC1:
                        raise NoResponse("Fast init: brak pozytywnej odpowiedzi 0xC1")
                    kb = rsp[1:3]
            except J2534Error as e:
                if e.code == 0x08:
                    raise
                raise NoResponse(f"Adres 0x{address:02X}: brak odpowiedzi ({e})") from e
            if kb[1] & 0x7F != 0x0F:
                raise ProtocolError(f"Bajty kluczowe {kb.hex(' ')}: moduł nie mówi KWP2000")
            # KB1: bit0 długość w bajcie formatu, bit2 nagłówek 1-bajtowy, bit3 nagłówek z adresami
            self.header = 1 if kb[0] & 0x04 and kb[0] & 0x01 else 3
        except BaseException:
            self.ch.close()
            raise

    def send(self, data: bytes) -> None:
        n = len(data)
        if n > 255:
            raise ValueError("Ramka KWP2000 ma najwyżej 255 bajtów")
        if self.header == 1:
            head = bytes((n,)) if n < 64 else bytes((0, n))
        else:
            head = (bytes((0x80 | n, self.target, 0xF1)) if n < 64
                    else bytes((0x80, self.target, 0xF1, n)))
        self.ch.write(head + data)

    @staticmethod
    def _unframe(raw: bytes) -> bytes:
        if not raw:
            return b""
        pos = 3 if raw[0] & 0xC0 else 1
        n = raw[0] & 0x3F
        if n == 0:
            if len(raw) <= pos:
                return b""
            n, pos = raw[pos], pos + 1
        return raw[pos:pos + n]  # ewentualna suma kontrolna na końcu odpada

    def recv(self, timeout_ms: int) -> bytes:
        m = self.ch.read(timeout_ms)
        return self._unframe(m.data) if m else b""

    def close(self) -> None:
        self.ch.close()


def me7_key(seed: bytes) -> bytes:
    """Klucz login dla ME7 (dostęp 0x27/01) - algorytm z NefMotoOpenSource (GPLv3)."""
    k = int.from_bytes(seed[:4], "big")
    for _ in range(5):
        k = ((k << 1) & 0xFFFFFFFF | 1) ^ 0x5FBD5DBD if k & 0x80000000 else k << 1
    return k.to_bytes(4, "big")


class KwpClient:
    def __init__(self, transport):
        self.t = transport

    def request(self, data: bytes, timeout_ms: int = 1500) -> bytes:
        return service_request(self.t.send, self.t.recv, data, timeout_ms)

    def start_session(self, session: int = 0x89) -> bytes:
        return self.request(bytes((0x10, session)))

    def ident(self, option: int = 0x9B) -> bytes:
        return self.request(bytes((0x1A, option)))[2:]

    def tester_present(self) -> None:
        self.request(b"\x3E")

    def dtcs(self) -> list[tuple[int, int]]:
        r = self.request(b"\x18\x02\xFF\x00")
        return [(int.from_bytes(r[i:i + 2], "big"), r[i + 2]) for i in range(2, len(r) - 2, 3)]

    def clear_dtcs(self) -> None:
        self.request(b"\x14\xFF\x00")

    def freeze_frame(self, dtc: int) -> bytes:
        """readStatusOfDTC (0x17) - status i warunki otoczenia; format zależy od modułu."""
        return self.request(b"\x17" + dtc.to_bytes(2, "big"))[1:]

    def group(self, number: int) -> bytes:
        return self.request(bytes((0x21, number)))[2:]

    def unlock(self, key_fn, level: int = 0x01) -> None:
        r = self.request(bytes((0x27, level)))
        seed = r[2:]
        if len(seed) < 4:
            return  # już odblokowany
        self.request(bytes((0x27, level + 1)) + key_fn(seed))

    def read_memory(self, address: int, size: int, block: int = 0x80, progress=None) -> bytes:
        out = bytearray()
        while len(out) < size:
            n = min(block, size - len(out))
            r = self.request(b"\x23" + (address + len(out)).to_bytes(3, "big") + bytes((n,)))[1:]
            if len(r) < n:
                raise ProtocolError(f"Niepełny odczyt pamięci @0x{address + len(out):06X}")
            out += r[:n]
            if progress:
                progress(len(out), size)
        return bytes(out)

    def close(self) -> None:
        self.t.close()
