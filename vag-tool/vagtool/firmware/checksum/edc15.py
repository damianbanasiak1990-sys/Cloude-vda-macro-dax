"""Sumy kontrolne Bosch EDC15P/VM („VAG TDI v4.1”), 512 KB.

Opis algorytmu na podstawie EcuSuite/VAGEDCSuite. Brak wsadu EDC15 w korpusie
testowym, więc zgodność potwierdza dopiero poprawny wynik na Twoim oryginale.
"""
from __future__ import annotations

from .base import Check, Report, put32, u16, u32

M = 0xFFFF
LAYOUTS = {
    "A": (0x10000, 0x14000, 0x4C000, 0x50000, 0x50B80, 0x5C000, 0x60000, 0x60B80,
          0x6C000, 0x70000, 0x70B80, 0x7C000),
    "B": (0x10000, 0x14000, 0x58000, 0x58B80, 0x64000, 0x70000, 0x70B80, 0x7C000),
}


def block_sum(d: bytes, pos: int, end: int, a: int, b: int) -> int:
    while True:
        carry = 0
        a ^= u16(d, pos)
        pos += 2
        n = b & 0xF
        if n:
            a = (a << n | a >> (16 - n)) & M
            carry = a & 1
        b = (b - u16(d, pos) - carry) & M
        pos += 2
        b ^= a
        if pos == end:
            break
        a = (a - u16(d, pos) + 0xDAAC) & M
        pos += 2
        b ^= u16(d, pos)
        pos += 2
        n = a & 0xF
        if n:
            b = (b >> n | b << (16 - n)) & M
        if pos == end:
            break
    return ((b ^ 0xDF9B) << 16) | ((a - 0x8631 + 0xDAAC) & M)


def _run(d: bytearray, layout: str, fix: bool) -> Report:
    edges = LAYOUTS[layout]
    rep = Report(f"Bosch EDC15 (układ {layout})")
    a = b = 0
    for lo, hi in zip(edges, edges[1:]):
        if set(d[lo:hi - 4]) == {0xC3}:
            continue
        calc = block_sum(d, lo, hi - 4, a, b)
        a, b = 0x8631, 0xEFCD
        if u32(d, hi - 4) == 0xC3C3C3C3:
            continue
        if fix:
            put32(d, hi - 4, calc)
        rep.checks.append(Check(f"Blok 0x{lo:05X}-0x{hi - 1:05X}", hi - 4, u32(d, hi - 4), calc))
    return rep


def best_layout(data: bytes) -> tuple[str, Report]:
    reps = {k: _run(bytearray(data), k, False) for k in LAYOUTS}
    k = max(reps, key=lambda k: (reps[k].ok, sum(c.ok for c in reps[k].checks)))
    return k, reps[k]


def verify(data: bytes) -> Report:
    _, rep = best_layout(data)
    if sum(c.ok for c in rep.checks) < 4:
        rep.problems.append("Mniej niż 4 zgodne bloki - to nie jest układ EDC15 v4.1")
    return rep


def correct(data: bytes) -> bytes:
    layout, rep = best_layout(data)
    if sum(c.ok for c in rep.checks) < 4:
        raise ValueError("Układ EDC15 nierozpoznany - korekta zabroniona")
    d = bytearray(data)
    _run(d, layout, True)
    return bytes(d)
