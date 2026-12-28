"""VW Transport Protocol 2.0 na surowym CAN 500 kbps (nośnik KWP2000)."""
from __future__ import annotations

import time

from ..j2534 import constants as K
from .base import NoResponse, ProtocolError


class CanBus:
    """Wspólny kanał CAN z filtrem przepuszczającym wszystko."""

    def __init__(self, dev, baud: int = 500000):
        self.ch = dev.connect(K.CAN, baud)
        self.ch.add_filter(K.PASS_FILTER, bytes(4), bytes(4))

    def send(self, can_id: int, data: bytes) -> None:
        self.ch.write(can_id.to_bytes(4, "big") + data)

    def recv(self, can_id: int, timeout_ms: int) -> bytes | None:
        end = time.monotonic() + timeout_ms / 1000
        while True:
            left = int((end - time.monotonic()) * 1000)
            m = self.ch.read(max(1, left))
            if m and int.from_bytes(m.data[:4], "big") == can_id:
                return m.data[4:]
            if left <= 0:
                return None

    def close(self) -> None:
        self.ch.close()


class TP20:
    SETUP_ID = 0x200
    MY_RX = 0x300

    def __init__(self, bus: CanBus, address: int, timeout_ms: int = 100):
        self.bus, self.address = bus, address
        self.tx_seq = self.rx_seq = 0
        self.block, self.gap = 15, 0.0
        bus.ch.clear_rx()
        # cel, C0=setup, nasz TX nieznany (bit "invalid"), nasz RX=0x300, aplikacja 1 (KWP)
        bus.send(self.SETUP_ID, bytes((address, 0xC0, 0x00, 0x10, 0x00, 0x03, 0x01)))
        r = bus.recv(self.SETUP_ID + address, timeout_ms)
        if r is None:
            raise NoResponse(f"TP2.0: moduł 0x{address:02X} milczy")
        if len(r) < 7 or r[1] != 0xD0:
            raise ProtocolError(f"TP2.0: kanał odrzucony ({r.hex(' ')})")
        self.rx_id = r[2] | (r[3] & 0x07) << 8
        self.tx_id = r[4] | (r[5] & 0x07) << 8
        bus.send(self.tx_id, bytes((0xA0, 0x0F, 0x8A, 0xFF, 0x32, 0xFF)))
        p = bus.recv(self.rx_id, 300)
        if not p or p[0] != 0xA1:
            raise ProtocolError("TP2.0: brak parametrów kanału (A1)")
        self.block = max(1, p[1])
        self.gap = self._time(p[4]) if len(p) > 4 else 0.01

    @staticmethod
    def _time(b: int) -> float:
        return (0.0001, 0.001, 0.01, 0.1)[b >> 6] * (b & 0x3F)

    def _control(self, f: bytes) -> bool:
        """Obsługa ramek sterujących; True, jeśli ramka została zużyta."""
        if f[0] == 0xA3:    # test kanału
            self.bus.send(self.tx_id, bytes((0xA1, 0x0F, 0x8A, 0xFF, 0x32, 0xFF)))
            return True
        if f[0] == 0xA8:
            raise ProtocolError("TP2.0: moduł zamknął kanał")
        return f[0] in (0xA1, 0xA4)

    def send(self, data: bytes) -> None:
        buf = len(data).to_bytes(2, "big") + data
        chunks = [buf[i:i + 7] for i in range(0, len(buf), 7)]
        in_block = 0
        for i, c in enumerate(chunks):
            last = i == len(chunks) - 1
            in_block += 1
            want_ack = last or in_block == self.block
            op = (0x10 if last else 0x00) if want_ack else 0x20
            self.bus.send(self.tx_id, bytes((op | self.tx_seq,)) + c)
            self.tx_seq = (self.tx_seq + 1) & 0x0F
            if want_ack:
                self._wait_ack()
                in_block = 0
            elif self.gap:
                time.sleep(self.gap)

    def _wait_ack(self) -> None:
        end = time.monotonic() + 1.0
        while time.monotonic() < end:
            f = self.bus.recv(self.rx_id, 200)
            if not f or self._control(f):
                continue
            if f[0] & 0xF0 == 0xB0:
                if f[0] & 0x0F != self.tx_seq:
                    raise ProtocolError("TP2.0: ACK z nieoczekiwanym numerem")
                return
            if f[0] & 0xF0 == 0x90:     # odebrano, ale moduł prosi o przerwę
                time.sleep(0.05)
                return
        raise NoResponse("TP2.0: brak ACK")

    def recv(self, timeout_ms: int) -> bytes:
        buf = bytearray()
        end = time.monotonic() + timeout_ms / 1000
        while True:
            left = int((end - time.monotonic()) * 1000)
            if left <= 0:
                return b""
            f = self.bus.recv(self.rx_id, left)
            if not f or self._control(f):
                continue
            op, seq = f[0] >> 4, f[0] & 0x0F
            if op > 3:
                continue
            if seq != self.rx_seq:
                raise ProtocolError(f"TP2.0: zgubiona ramka (jest {seq}, miało być {self.rx_seq})")
            self.rx_seq = (seq + 1) & 0x0F
            buf += f[1:]
            if op in (0, 1):
                self.bus.send(self.tx_id, bytes((0xB0 | self.rx_seq,)))
            if op in (1, 3):
                n = int.from_bytes(buf[:2], "big")
                if len(buf) - 2 < n:
                    raise ProtocolError("TP2.0: wiadomość krótsza niż deklarowana")
                return bytes(buf[2:2 + n])

    def close(self) -> None:
        self.bus.send(self.tx_id, b"\xA8")
