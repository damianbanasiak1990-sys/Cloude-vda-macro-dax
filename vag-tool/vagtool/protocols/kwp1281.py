"""KWP1281: 5-baud init, bloki z potwierdzaniem każdego bajtu, usługi VAG.

Uwaga sprzętowa: sterownik czeka na negację każdego bajtu ok. 50 ms, a każdy bajt
to osobny cykl USB interfejsu. Jeżeli sesja się rwie, skróć opóźnienia USB
(bez huba, bez maszyny wirtualnej).
"""
from __future__ import annotations

from dataclasses import dataclass

from ..j2534 import constants as K
from ..j2534.api import J2534Error
from .base import NoResponse, ProtocolError
from .kline import KLine, odd_parity

END = 0x03
ACK, NAK, END_COM = 0x09, 0x0A, 0x06


@dataclass
class Block:
    title: int
    data: bytes


# Wzory grup pomiarowych: typ -> (jednostka, funkcja(a, b))
FORMULAS = {
    1: ("rpm", lambda a, b: a * b * 0.2), 2: ("%", lambda a, b: a * b * 0.002),
    3: ("°", lambda a, b: a * b * 0.002), 4: ("°", lambda a, b: (b - 127) * 0.01 * a),
    5: ("°C", lambda a, b: a * (b - 100) * 0.1), 6: ("V", lambda a, b: a * b * 0.001),
    7: ("km/h", lambda a, b: a * b * 0.01), 8: ("", lambda a, b: a * b * 0.1),
    9: ("°", lambda a, b: (b - 127) * 0.02 * a), 11: ("", lambda a, b: 0.0001 * a * (b - 128) + 1),
    12: ("Ohm", lambda a, b: a * b * 0.001), 14: ("bar", lambda a, b: a * b * 0.005),
    15: ("ms", lambda a, b: a * b * 0.01), 18: ("mbar", lambda a, b: a * b * 0.04),
    19: ("l", lambda a, b: a * b * 0.01), 20: ("%", lambda a, b: a * (b - 128) / 128),
    21: ("V", lambda a, b: a * b * 0.001), 22: ("ms", lambda a, b: a * b * 0.001),
    23: ("%", lambda a, b: b * a / 256), 25: ("g/s", lambda a, b: b * 1.421 + a / 182),
    27: ("°", lambda a, b: abs(b - 128) * 0.01 * a), 33: ("%", lambda a, b: 100 * b / a if a else 0),
    34: ("kW", lambda a, b: (b - 128) * 0.01 * a), 35: ("l/h", lambda a, b: a * b * 0.01),
    36: ("km", lambda a, b: a * 2560 + b * 10), 37: ("", lambda a, b: b),
}


def decode_group(data: bytes) -> list[dict]:
    out = []
    for i in range(0, len(data) - len(data) % 3, 3):
        t, a, b = data[i:i + 3]
        if t == 16:
            out.append({"value": f"{a & b:08b}", "unit": "bity", "raw": [t, a, b]})
        elif t == 17:
            out.append({"value": bytes((a, b)).decode("latin1"), "unit": "", "raw": [t, a, b]})
        elif t in FORMULAS:
            unit, fn = FORMULAS[t]
            out.append({"value": round(fn(a, b), 3), "unit": unit, "raw": [t, a, b]})
        else:
            out.append({"value": f"{a:02X} {b:02X}", "unit": f"typ {t}", "raw": [t, a, b]})
    return out


class KWP1281:
    def __init__(self, dev, address: int, baud: int = 10400):
        self.address = address
        self.counter = 0
        self.ident = ""
        self.coding: int | None = None
        self.wsc: int | None = None
        self.line = KLine(dev, baud)
        try:
            self._wake(address)
            self._read_ident()
        except BaseException:
            self.line.close()
            raise

    def _wake(self, address: int) -> None:
        self.line.ch.set_config({K.FIVE_BAUD_MOD: K.FIVE_BAUD_MOD_INV_KB2})
        # Większość modułów czyta adres jako 7O1; część (np. ME7) porównuje pełne 8N1.
        last: Exception | None = None
        for addr in dict.fromkeys((odd_parity(address), address)):
            try:
                kb = self.line.ch.five_baud_init(addr)
            except J2534Error as e:
                if e.code == 0x08:      # odłączony interfejs to nie „brak modułu”
                    raise
                last = e
                continue
            if kb[0] & 0x7F == 0x01 and kb[1] & 0x7F == 0x0A:
                return
            raise ProtocolError(f"Bajty kluczowe {kb.hex(' ')}: moduł nie mówi KWP1281")
        raise NoResponse(f"Adres 0x{address:02X}: brak odpowiedzi na 5-baud init ({last})")

    # --- warstwa bloków -------------------------------------------------
    def _recv_byte_ack(self) -> int:
        b = self.line.recv(1)[0]
        self.line.send(bytes((b ^ 0xFF,)))
        return b

    def recv_block(self) -> Block:
        length = self._recv_byte_ack()
        if length < 3:
            raise ProtocolError(f"Zła długość bloku: {length}")
        self.counter = self._recv_byte_ack()
        title = self._recv_byte_ack()
        data = bytes(self._recv_byte_ack() for _ in range(length - 3))
        if self.line.recv(1)[0] != END:
            raise ProtocolError("Brak znacznika końca bloku 0x03")
        return Block(title, data)

    def send_block(self, title: int, data: bytes = b"") -> None:
        self.counter = (self.counter + 1) & 0xFF
        for b in bytes((len(data) + 3, self.counter, title)) + data:
            self.line.send(bytes((b,)))
            echo = self.line.recv(1)[0]
            if echo != b ^ 0xFF:
                raise ProtocolError(f"Złe potwierdzenie bajtu {b:02X}: {echo:02X}")
        self.line.send(bytes((END,)))

    def request(self, title: int, data: bytes = b"") -> list[Block]:
        """Wysyła żądanie i zbiera bloki aż do ACK/NAK sterownika."""
        self.send_block(title, data)
        out = []
        while True:
            b = self.recv_block()
            if b.title == NAK:
                raise ProtocolError(f"Sterownik odrzucił blok 0x{title:02X}")
            if b.title == ACK:
                return out
            out.append(b)
            self.send_block(ACK)

    def _read_ident(self) -> None:
        text = []
        while True:
            b = self.recv_block()
            if b.title == ACK:
                break
            if b.title == 0xF6:
                if len(b.data) == 5 and b.data[0] == 0:
                    raw = int.from_bytes(b.data[1:3], "big")
                    self.coding = raw >> 1
                    self.wsc = ((raw & 1) << 16) | int.from_bytes(b.data[3:5], "big")
                else:
                    text.append(bytes(c & 0x7F for c in b.data).decode("latin1"))
            self.send_block(ACK)
        self.ident = "".join(text).strip()

    # --- usługi ---------------------------------------------------------
    def keep_alive(self) -> None:
        self.request(ACK)

    def dtcs(self) -> list[tuple[int, int]]:
        out = []
        for b in self.request(0x07):
            if b.title == 0xFC:
                for i in range(0, len(b.data) - 2, 3):
                    code = int.from_bytes(b.data[i:i + 2], "big")
                    if code != 0xFFFF:
                        out.append((code, b.data[i + 2]))
        return out

    def clear_dtcs(self) -> None:
        self.request(0x05)

    def group(self, number: int, basic_setting: bool = False) -> list[dict]:
        """Grupa pomiarowa (0x29) albo nastawa podstawowa (0x28)."""
        blocks = self.request(0x28 if basic_setting else 0x29, bytes((number,)))
        return [v for b in blocks if b.title in (0xE7, 0xF4) for v in decode_group(b.data)]

    def adaptation_read(self, channel: int) -> int:
        return self._adaptation(self.request(0x21, bytes((channel,))), channel)

    def adaptation_test(self, channel: int, value: int) -> int:
        return self._adaptation(self.request(0x22, bytes((channel,)) + value.to_bytes(2, "big")), channel)

    @staticmethod
    def _adaptation(blocks: list[Block], channel: int) -> int:
        for b in blocks:
            if b.title == 0xE6 and len(b.data) >= 3 and b.data[0] == channel:
                return int.from_bytes(b.data[1:3], "big")
        raise ProtocolError(f"Kanał adaptacji {channel} niedostępny")

    def adaptation_save(self, channel: int, value: int, permit) -> int:
        permit.consume(f"kwp1281:{self.address:02X}:adapt:{channel}", value.to_bytes(2, "big"))
        payload = bytes((channel,)) + value.to_bytes(2, "big") + (self.wsc or 0).to_bytes(3, "big")
        return self._adaptation(self.request(0x2A, payload), channel)

    def write_coding(self, coding: int, permit) -> None:
        permit.consume(f"kwp1281:{self.address:02X}:coding", coding.to_bytes(3, "big"))
        wsc = self.wsc or 0
        raw = (coding << 1) | (wsc >> 16 & 1)
        self.send_block(0x10, raw.to_bytes(2, "big") + (wsc & 0xFFFF).to_bytes(2, "big"))
        self._read_ident()  # sterownik odsyła nowy ident z kodowaniem
        if self.coding != coding:
            raise ProtocolError(f"Sterownik nie przyjął kodowania (jest {self.coding})")

    def login(self, code: int) -> None:
        self.request(0x2B, code.to_bytes(2, "big") + (self.wsc or 0).to_bytes(3, "big"))

    def read_memory(self, kind: str, address: int, count: int) -> bytes:
        title, reply = {"ram": (0x01, 0xFE), "rom": (0x03, 0xFD), "eeprom": (0x19, 0xEF)}[kind]
        for b in self.request(title, bytes((count,)) + address.to_bytes(2, "big")):
            if b.title == reply:
                return b.data
        raise ProtocolError(f"Odczyt {kind} @0x{address:04X} niedostępny")

    def close(self) -> None:
        try:
            self.send_block(END_COM)
        except Exception:
            pass  # sesja i tak wygasa po stronie sterownika
        self.line.close()
