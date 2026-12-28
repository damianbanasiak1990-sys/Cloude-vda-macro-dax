"""Surowy strumień bajtów po K-Line (kanał ISO9141 bez sumy kontrolnej).

Używany przez KWP1281 i bootloader C167, które potrzebują pojedynczych bajtów,
a nie ramek. J2534 dzieli odbiór na wiadomości przerwą P1_MAX, dlatego jest ona
ustawiona na minimum, a `recv` skleja dane z bufora.
"""
from __future__ import annotations

import time

from ..j2534 import constants as K
from .base import NoResponse


def odd_parity(b: int) -> int:
    """Adres 7O1 zapisany jako 8 bitów (bit 7 = nieparzystość)."""
    b &= 0x7F
    return b | (0x80 if bin(b).count("1") % 2 == 0 else 0)


class KLine:
    def __init__(self, dev, baud: int):
        self.ch = dev.connect(K.ISO9141, baud, K.ISO9141_NO_CHECKSUM)
        # P1_MAX i P3_MIN/P4_MIN są w jednostkach 0,5 ms
        self.ch.set_config({K.LOOPBACK: 0, K.P1_MAX: 2, K.P3_MIN: 0, K.P4_MIN: 0})
        self.ch.add_filter(K.PASS_FILTER, b"\x00", b"\x00")
        self.buf = bytearray()

    def send(self, data: bytes) -> None:
        self.ch.write(data)

    def recv(self, n: int, timeout_ms: int = 1000) -> bytes:
        end = time.monotonic() + timeout_ms / 1000
        while len(self.buf) < n:
            left = int((end - time.monotonic()) * 1000)
            msg = self.ch.read(max(1, left))
            if msg:
                self.buf += msg.data
            elif left <= 0:
                raise NoResponse(f"K-Line: odebrano {len(self.buf)} z {n} bajtów")
        out = bytes(self.buf[:n])
        del self.buf[:n]
        return out

    def flush(self) -> None:
        self.buf.clear()
        self.ch.clear_rx()

    def close(self) -> None:
        self.ch.close()
