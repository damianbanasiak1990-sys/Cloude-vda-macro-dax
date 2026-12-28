from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class Check:
    name: str
    offset: int
    stored: int
    calc: int

    @property
    def ok(self) -> bool:
        return self.stored == self.calc

    def to_json(self) -> dict:
        return {"name": self.name, "offset": self.offset, "stored": f"{self.stored:08X}",
                "calc": f"{self.calc:08X}", "ok": self.ok}


@dataclass
class Report:
    algorithm: str
    checks: list[Check] = field(default_factory=list)
    problems: list[str] = field(default_factory=list)   # czego nie dało się sprawdzić
    notes: list[str] = field(default_factory=list)

    @property
    def ok(self) -> bool:
        return bool(self.checks) and not self.problems and all(c.ok for c in self.checks)

    @property
    def summary(self) -> str:
        if self.problems:
            return "; ".join(self.problems)
        if not self.checks:
            return "nieznany typ sum kontrolnych"
        bad = [c for c in self.checks if not c.ok]
        return (f"{len(bad)} z {len(self.checks)} błędnych: "
                + ", ".join(f"{c.name} @0x{c.offset:X}" for c in bad[:4])) if bad \
            else f"wszystkie {len(self.checks)} poprawne"

    def to_json(self) -> dict:
        return {"algorithm": self.algorithm, "ok": self.ok, "summary": self.summary,
                "checks": [c.to_json() for c in self.checks], "problems": self.problems,
                "notes": self.notes}


def u16(d, o):
    return d[o] | d[o + 1] << 8


def u32(d, o):
    return int.from_bytes(d[o:o + 4], "little")


def put32(d, o, v):
    d[o:o + 4] = (v & 0xFFFFFFFF).to_bytes(4, "little")
