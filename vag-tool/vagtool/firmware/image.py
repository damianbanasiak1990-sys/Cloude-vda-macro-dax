"""Wczytanie wsadu: identyfikacja, rodzina procesora, struktury wewnętrzne."""
from __future__ import annotations

import re
from collections import Counter
from dataclasses import dataclass, field

from ..safety.gate import sha256
from .checksum.me7 import is_me7

PART = re.compile(rb"(?<![0-9A-Z])([0-9][0-9A-Z]{2})[ ]?(9[0-9]{2})[ ]?([0-9]{3})([ ]?[A-Z]{1,2})?(?![0-9a-z])")
BOSCH_HW = re.compile(rb"(026[0-9]{7}|028[0-9]{7})")
BOSCH_SW = re.compile(rb"(1037[0-9]{6})")
FAMILIES = [("EDC17", rb"EDC17"), ("MED17", rb"MED17"), ("EDC16", rb"EDC16"), ("EDC15", rb"EDC15"),
            ("MED9", rb"MED9"), ("ME7", rb"ME7[./0-9]"), ("M5.9", rb"/M5\.9"), ("M3.8", rb"/M3\.8"),
            ("SIMOS", rb"SIMOS|S8[0-9]{2}")]


@dataclass
class Image:
    name: str
    data: bytes
    cpu: str = "nieznany"
    cpu_note: str = ""
    family: str = ""
    parts: list[str] = field(default_factory=list)
    hw: list[str] = field(default_factory=list)
    sw: list[str] = field(default_factory=list)

    @classmethod
    def load(cls, name: str, data: bytes) -> "Image":
        if not data or len(data) > 16 << 20:
            raise ValueError("Pusty plik albo plik większy niż 16 MB")
        im = cls(name, bytes(data))
        d = im.data
        im.cpu, im.cpu_note = detect_cpu(d)
        im.parts = _top(b"".join(m.groups(b"")).replace(b" ", b"") for m in PART.finditer(d))
        im.hw = _top(m.group(1) for m in BOSCH_HW.finditer(d))
        im.sw = _top(m.group(1) for m in BOSCH_SW.finditer(d))
        im.family = "ME7" if is_me7(d) else next(
            (n for n, rx in FAMILIES if re.search(rx, d)), "")
        if not im.family and im.part[3:9] == "927156":
            im.family = "ZF 5HP19 (01V)"
        return im

    @property
    def part(self) -> str:
        return self.parts[0] if self.parts else ""

    @property
    def sha(self) -> str:
        return sha256(self.data)

    @property
    def endian(self) -> str:
        return "big" if self.cpu == "m68k" else "little"

    @property
    def cal_region(self) -> tuple[int, int]:
        return (0x10000, 0x20000) if self.family == "ME7" else (0, len(self.data))

    def to_json(self) -> dict:
        return {"name": self.name, "size": len(self.data), "sha256": self.sha, "cpu": self.cpu,
                "cpu_note": self.cpu_note, "family": self.family or "nierozpoznana", "part": self.part,
                "parts": self.parts, "hw": self.hw, "sw": self.sw, "endian": self.endian,
                "cal_region": list(self.cal_region)}


def _top(items) -> list[str]:
    return [k.decode("latin1") for k, _ in Counter(items).most_common(6)]


def detect_cpu(d: bytes) -> tuple[str, str]:
    """Rozpoznanie po tablicy wektorów, bez zgadywania z nazwy pliku."""
    if len(d) < 0x400:
        return "nieznany", "plik za krótki (EEPROM?)"
    jmps = sum(d[i] == 0xFA for i in range(0, 0x200, 4))
    if is_me7(d) or jmps >= 32:
        return "C16x", f"tablica wektorów C166/ST10: {jmps} skoków JMPS"
    sp, pc = int.from_bytes(d[:4], "big"), int.from_bytes(d[4:8], "big")
    vec = [int.from_bytes(d[i:i + 4], "big") for i in range(8, 0x100, 4)]
    good = sum(0x100 <= v < len(d) and v % 2 == 0 for v in vec)
    if sp % 2 == 0 and 0x100 <= pc < len(d) and pc % 2 == 0 and good >= 40:
        return "m68k", f"tablica wektorów 68k: PC=0x{pc:06X}, {good} poprawnych wektorów"
    sample = d[:min(len(d), 0x100000)]
    tri = sum(sample[i] in (0x80, 0xA0) and sample[i - 1] < 0x40 for i in range(3, len(sample), 4))
    if len(d) >= 0x180000 and tri > len(sample) // 4 * 0.03:
        return "TriCore", f"{tri} wskaźników w segmencie 0x80/0xA0"
    return "nieznany", "tablica wektorów nie pasuje do C16x, 68k ani TriCore"


def structures(im: Image, limit: int = 400) -> dict:
    """Wektory, najczęściej wołane funkcje (biblioteki) i segmenty pliku."""
    d = im.data
    vectors, functions = [], []
    if im.cpu == "C16x":
        for i in range(0, 0x200, 4):
            if d[i] == 0xFA:
                vectors.append({"offset": i, "target": d[i + 1] << 16 | d[i + 2] | d[i + 3] << 8,
                                "kind": "JMPS"})
        calls: Counter = Counter()
        for i in range(0, len(d) - 3, 2):       # CALLS seg, caddr = DA ss ll hh
            if d[i] == 0xDA and d[i + 2] % 2 == 0 and (d[i + 1] < 2 or d[i + 1] & 0xF0 == 0x80):
                calls[d[i + 1] << 16 | d[i + 2] | d[i + 3] << 8] += 1
        functions = [{"address": a, "calls": n} for a, n in calls.most_common(limit) if n >= 3]
    elif im.cpu == "m68k":
        for i in range(0, 0x100, 4):
            vectors.append({"offset": i, "target": int.from_bytes(d[i:i + 4], "big"), "kind": "wektor"})
        calls = Counter()
        for i in range(0, len(d) - 5, 2):       # JSR (xxx).L = 4EB9
            if d[i] == 0x4E and d[i + 1] == 0xB9:
                a = int.from_bytes(d[i + 2:i + 6], "big")
                if a < len(d) and a % 2 == 0:
                    calls[a] += 1
        functions = [{"address": a, "calls": n} for a, n in calls.most_common(limit) if n >= 3]
    segs, start, page = [], 0, 0x1000
    kind_of = lambda p: "puste" if len(set(p)) == 1 else "dane/kod"  # noqa: E731
    kinds = [kind_of(d[i:i + page]) for i in range(0, len(d), page)]
    for i in range(1, len(kinds) + 1):
        if i == len(kinds) or kinds[i] != kinds[start]:
            segs.append({"start": start * page, "end": min(i * page, len(d)) - 1, "kind": kinds[start]})
            start = i
    strings = [{"offset": m.start(), "text": m.group().decode("latin1")}
               for m in re.finditer(rb"[ -~]{10,}", d)
               if len(set(m.group())) > 5 and re.search(rb"[0-9]{3}|[A-Za-z]{4}", m.group())][:200]
    return {"vectors": vectors, "functions": functions, "segments": segs, "strings": strings}
