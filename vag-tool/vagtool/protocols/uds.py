"""UDS (ISO 14229) po ISO 15765-2; segmentację wykonuje interfejs J2534."""
from __future__ import annotations

from ..j2534 import constants as K
from .base import ProtocolError, service_request


class IsoTpBus:
    def __init__(self, dev, baud: int = 500000):
        self.ch = dev.connect(K.ISO15765, baud)
        self.ch.set_config({K.ISO15765_BS: 0, K.ISO15765_STMIN: 0})

    def close(self) -> None:
        self.ch.close()


class UdsClient:
    def __init__(self, bus: IsoTpBus, tx_id: int, rx_id: int):
        self.bus, self.tx, self.rx = bus, tx_id.to_bytes(4, "big"), rx_id.to_bytes(4, "big")
        self.filter = bus.ch.add_filter(K.FLOW_CONTROL_FILTER, b"\xFF" * 4, self.rx, self.tx,
                                        K.ISO15765_FRAME_PAD)

    def _send(self, data: bytes) -> None:
        self.bus.ch.write(self.tx + data, K.ISO15765_FRAME_PAD)

    def _recv(self, timeout_ms: int) -> bytes:
        m = self.bus.ch.read(timeout_ms)
        while m and m.data[:4] != self.rx:
            m = self.bus.ch.read(timeout_ms)
        return m.data[4:] if m else b""

    def request(self, data: bytes, timeout_ms: int = 1000) -> bytes:
        return service_request(self._send, self._recv, data, timeout_ms)

    def session(self, kind: int = 0x03) -> bytes:
        return self.request(bytes((0x10, kind)))

    def read_did(self, did: int, timeout_ms: int = 1000) -> bytes:
        r = self.request(b"\x22" + did.to_bytes(2, "big"), timeout_ms)
        if int.from_bytes(r[1:3], "big") != did:
            raise ProtocolError("Odpowiedź dotyczy innego DID")
        return r[3:]

    def write_did(self, did: int, data: bytes, permit) -> None:
        permit.consume(f"uds:{self.tx.hex()}:did:{did:04X}", data)
        self.request(b"\x2E" + did.to_bytes(2, "big") + data)

    def dtcs(self) -> list[tuple[int, int]]:
        r = self.request(b"\x19\x02\xFF")
        return [(int.from_bytes(r[i:i + 3], "big"), r[i + 3]) for i in range(3, len(r) - 3, 4)]

    def freeze_frame(self, dtc: int) -> bytes:
        return self.request(b"\x19\x06" + dtc.to_bytes(3, "big") + b"\xFF")[2:]

    def clear_dtcs(self) -> None:
        self.request(b"\x14\xFF\xFF\xFF")

    def close(self) -> None:
        self.bus.ch.remove_filter(self.filter)
