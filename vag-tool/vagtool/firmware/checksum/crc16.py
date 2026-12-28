"""CRC-16/XMODEM dla sterowników skrzyń ZF 5HP19/5HP24 (Bosch GS8.xx).

Publiczne projekty podają sam algorytm CRC-16/XMODEM dla 5HP19/5HP24, ale układ
bloków zależy od wersji. Dlatego narzędzie nie zgaduje: szuka kandydatów, a profil
staje się zaufany dopiero, gdy ten sam blok zgadza się na >= 2 różnych oryginałach.
"""
from __future__ import annotations

import binascii
import json
from dataclasses import asdict, dataclass
from pathlib import Path

from .base import Check, Report


@dataclass(frozen=True)
class Block:
    start: int
    end: int        # koniec danych, bez sumy
    offset: int     # położenie sumy (big endian)


def crc(data: bytes, init: int = 0) -> int:
    return binascii.crc_hqx(data, init)


def candidates(d: bytes, step: int = 0x1000) -> list[Block]:
    """Bloki zaczynające się na granicy `step`, z sumą tuż za danymi.

    Końce ograniczamy do granic stron i miejsc, za którymi zaczyna się wypełnienie
    FF. Bez tego przypadkowe trafienia (1/65536 na próbę) zasypałyby wynik.
    """
    ends = {e for e in range(0x400, len(d) + 1, 0x400)}
    for i in range(0x100, len(d) - 16, 2):
        if d[i:i + 16] == b"\xFF" * 16 and d[i - 1] != 0xFF:
            ends.add(i)
    order = sorted(ends)
    out = []
    for start in range(0, len(d) - 0x400, step):
        if d[start:start + 32] in (b"\xFF" * 32, bytes(32)):
            continue
        c, pos = 0, start
        for e in order:
            if e - 2 < start + 0x100:
                continue
            c = crc(d[pos:e - 2], c)
            pos = e - 2
            if int.from_bytes(d[e - 2:e], "big") == c and c not in (0, 0xFFFF):
                out.append(Block(start, e - 2, e - 2))
    return out


class ProfileStore:
    """Potwierdzone układy sum: rodzina (np. '8D0927156') -> bloki."""

    def __init__(self, path: Path):
        self.path = Path(path)
        try:
            self.data = json.loads(self.path.read_text("utf-8"))
        except FileNotFoundError:
            self.data = {}

    def learn(self, family: str, digest: str, blocks: list[Block]) -> dict:
        p = self.data.setdefault(family, {"files": [], "blocks": None})
        if digest not in p["files"]:
            new = {tuple(asdict(b).values()) for b in blocks}
            old = None if p["blocks"] is None else {tuple(b) for b in p["blocks"]}
            p["blocks"] = sorted(new if old is None else old & new)
            p["files"].append(digest)
            self.path.parent.mkdir(parents=True, exist_ok=True)
            self.path.write_text(json.dumps(self.data, indent=1), "utf-8")
        return p

    def trusted(self, family: str) -> list[Block]:
        p = self.data.get(family)
        return [Block(*b) for b in p["blocks"]] if p and len(p["files"]) >= 2 else []


def run(data: bytes, blocks: list[Block], fix: bool = False) -> tuple[bytes, Report]:
    d = bytearray(data)
    rep = Report("ZF/Bosch TCU CRC-16")
    for b in blocks:
        c = crc(bytes(d[b.start:b.end]))
        if fix:
            d[b.offset:b.offset + 2] = c.to_bytes(2, "big")
        rep.checks.append(Check(f"Blok 0x{b.start:05X}-0x{b.end - 1:05X}", b.offset,
                                int.from_bytes(d[b.offset:b.offset + 2], "big"), c))
    return bytes(d), rep
