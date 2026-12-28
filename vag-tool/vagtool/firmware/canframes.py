"""Ramki CAN napędu VAG (platformy PQ/B5-B7): baza sygnałów i wyszukiwanie ID we wsadzie."""
from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Signal:
    name: str
    start: int      # bit początkowy, Intel
    length: int
    factor: float
    add: float
    unit: str
    sure: bool = True   # False = położenie bitów różni się między platformami


FRAMES: dict[int, tuple[str, str, tuple[Signal, ...]]] = {
    0x280: ("Motor_1", "ECU", (
        Signal("Moment silnika (wewnętrzny)", 8, 8, 0.39, 0, "%"),
        Signal("Obroty silnika", 16, 16, 0.25, 0, "rpm"),
        Signal("Moment bez ingerencji zewn.", 32, 8, 0.39, 0, "%"),
        Signal("Pedał gazu", 40, 8, 0.4, 0, "%"),
        Signal("Straty mechaniczne", 48, 8, 0.39, 0, "%"),
        Signal("Moment żądany przez kierowcę", 56, 8, 0.39, 0, "%"))),
    0x288: ("Motor_2", "ECU", (
        Signal("Temperatura płynu", 8, 8, 0.75, -48, "°C"),
        Signal("Światło stopu", 16, 1, 1, 0, ""),
        Signal("Prędkość pojazdu", 24, 8, 1.28, 0, "km/h"))),
    0x380: ("Motor_3", "ECU", (Signal("Temperatura powietrza", 8, 8, 0.75, -48, "°C", False),)),
    0x480: ("Motor_5", "ECU", ()),
    0x488: ("Motor_6", "ECU", ()),
    0x440: ("Getriebe_1", "TCU", (
        Signal("Zmiana biegu w toku", 0, 1, 1, 0, "", False),
        Signal("Bieg docelowy", 8, 4, 1, 0, ""),
        Signal("Pozycja wybieraka", 12, 4, 1, 0, ""),
        Signal("Żądany moment silnika (redukcja)", 24, 8, 0.39, 0, "%", False))),
    0x540: ("Getriebe_2", "TCU", ()),
    0x1A0: ("Bremse_1", "ABS", (Signal("Prędkość pojazdu", 17, 15, 0.01, 0, "km/h"),)),
    0x4A0: ("Bremse_3", "ABS", tuple(
        Signal(f"Prędkość koła {k}", 1 + 16 * i, 15, 0.01, 0, "km/h")
        for i, k in enumerate(("LP", "PP", "LT", "PT")))),
    0x5A0: ("Bremse_2", "ABS", ()),
    0x320: ("Kombi_1", "Licznik", (Signal("Prędkość wyświetlana", 46, 10, 0.32, 0, "km/h", False),)),
    0x420: ("Kombi_2", "Licznik", ()),
    0x520: ("Kombi_3", "Licznik", ()),
    0x3D0: ("Lenkhilfe_1", "Wspomaganie", ()),
}


def decode(can_id: int, data: bytes) -> dict | None:
    f = FRAMES.get(can_id)
    if not f:
        return None
    v = int.from_bytes(data, "little")
    return {"id": can_id, "name": f[0], "source": f[1], "signals": [
        {"name": s.name, "value": round((v >> s.start & (1 << s.length) - 1) * s.factor + s.add, 2),
         "unit": s.unit, "sure": s.sure}
        for s in f[2] if s.start + s.length <= 8 * len(data)]}


def _c167(i: int) -> int:
    """11-bitowe ID w układzie rejestru arbitrażu C167CR (UAR, little endian)."""
    return i >> 3 | (i & 7) << 13


def find_tables(d: bytes, endian: str, window: int = 0x80, need: int = 4) -> list[dict]:
    """Skupiska znanych ID blisko siebie = prawdopodobna tablica obiektów CAN."""
    out = []
    for enc, fn in (("wprost", lambda i: i), ("<<5", lambda i: i << 5), ("rejestr C167", _c167)):
        want = {fn(i).to_bytes(2, endian): i for i in FRAMES}
        hits = [(i, want[d[i:i + 2]]) for i in range(0, len(d) - 1, 2) if d[i:i + 2] in want]
        k = 0
        while k < len(hits):
            j = k
            while j + 1 < len(hits) and hits[j + 1][0] - hits[j][0] <= window:
                j += 1
            ids = {i for _, i in hits[k:j + 1]}
            if len(ids) >= need:
                out.append({"offset": hits[k][0], "end": hits[j][0] + 1, "encoding": enc,
                            "ids": [{"offset": o, "id": i, "name": FRAMES[i][0], "source": FRAMES[i][1]}
                                    for o, i in hits[k:j + 1]], "distinct": len(ids)})
            k = j + 1
    return sorted(out, key=lambda t: -t["distinct"])
