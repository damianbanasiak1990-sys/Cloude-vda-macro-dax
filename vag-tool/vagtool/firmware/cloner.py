"""Klonowanie map między wsadami z kontrolą zgodności."""
from __future__ import annotations

from .definitions import MapDef, read_axis
from .image import Image


def compatibility(src: Image, dst: Image) -> dict:
    """'pełna' = to samo oprogramowanie, więc te same adresy; 'warunkowa' = wymaga
    osobnej definicji dla celu; 'brak' = klonowanie zabronione."""
    problems, notes = [], []
    if src.cpu != dst.cpu:
        problems.append(f"Różne procesory: {src.cpu} / {dst.cpu}")
    if src.family != dst.family:
        problems.append(f"Różne rodziny sterowników: {src.family or '?'} / {dst.family or '?'}")
    if len(src.data) != len(dst.data):
        problems.append("Różne rozmiary wsadów")
    if problems:
        return {"level": "brak", "problems": problems, "notes": notes}
    known = bool(src.part and src.sw)
    same = known and src.part == dst.part and src.sw[:1] == dst.sw[:1] and src.hw[:1] == dst.hw[:1]
    if not same:
        notes.append(f"Wersje: {src.part or '?'} SW {src.sw[:1] or '?'} / {dst.part or '?'} SW {dst.sw[:1] or '?'}")
    return {"level": "pełna" if same else "warunkowa", "problems": problems, "notes": notes}


def clone(src: Image, dst: Image, pairs: list[tuple[MapDef, MapDef]], explicit_target: bool) -> tuple[bytes, list[str]]:
    """Zwraca NOWY wsad docelowy (bez przeliczonych sum) i dziennik operacji.

    explicit_target: definicje celu pochodzą z osobnego pliku dla tej wersji SW.
    """
    c = compatibility(src, dst)
    if c["level"] == "brak":
        raise ValueError("Klonowanie zabronione: " + "; ".join(c["problems"]))
    if c["level"] == "warunkowa" and not explicit_target:
        raise ValueError("Różne wersje oprogramowania - adresy mogą się nie zgadzać. "
                         "Wczytaj osobną definicję (XDF/JSON) dla wsadu docelowego")
    out = bytearray(dst.data)
    log = []
    for s, t in pairs:
        for m, d in ((s, src.data), (t, dst.data)):
            if m.offset + m.size > len(d):
                raise ValueError(f"{m.name}: mapa wychodzi poza plik")
        if (s.cols, s.rows, s.bits, s.signed, s.endian) != (t.cols, t.rows, t.bits, t.signed, t.endian):
            raise ValueError(f"{s.name}: inny rozmiar lub format w pliku docelowym")
        if abs(s.factor - t.factor) > 1e-9 * abs(s.factor) or abs(s.add - t.add) > 1e-9:
            raise ValueError(f"{s.name}: inny współczynnik przeliczeniowy")
        for a, b, which in ((s.x, t.x, "X"), (s.y, t.y, "Y")):
            if read_axis(src.data, a, s.endian) != read_axis(dst.data, b, t.endian):
                raise ValueError(f"{s.name}: oś {which} różni się - wartości trafiłyby w inne punkty pracy")
        new = src.data[s.offset:s.offset + s.size]
        n = sum(x != y for x, y in zip(new, dst.data[t.offset:t.offset + t.size]))
        out[t.offset:t.offset + t.size] = new
        log.append(f"{s.name}: 0x{s.offset:X} -> 0x{t.offset:X}, {s.size} B, zmieniono {n} B")
    return bytes(out), log
