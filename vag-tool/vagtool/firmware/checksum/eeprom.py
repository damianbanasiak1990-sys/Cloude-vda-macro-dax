"""EEPROM 95040 (512 B) ze sterowników ME7.1/7.5: 32 strony po 16 bajtów.

Mapa deskryptorów stron pochodzi z NefMotoOpenSource (GPLv3).
"""
from __future__ import annotations

from .base import Check, Report, u16

PAGES = (0xFF18, 0x0017, 0x0117, 0x0207, 0x0307, 0x0437, 0x0533, 0x06B7,
         0x06F7, 0x07B3, 0x07F3, 0x08B7, 0x08F7, 0x09B3, 0x09F3, 0x0AB3,
         0x0AF3, 0x0B32, 0x0B10, 0x0B10, 0x0B10, 0x0C37, 0x0D33, 0x0E33,
         0x0F33, 0x1033, 0x1133, 0x1233, 0x1235, 0x1235, 0x13B7, 0x13F7)
READ_ONLY_PAGES = (28, 29)      # sprawdzane, ale nigdy nieprzeliczane


def page_sum(d: bytes, page: int) -> int:
    s = sum(d[page * 16:page * 16 + 14]) + page - (1 if PAGES[page] & 0x40 else 0)
    return -s & 0xFFFF


def verify(d: bytes) -> Report:
    rep = Report("EEPROM ME7 95040")
    for p, desc in enumerate(PAGES):
        if desc & 1:
            rep.checks.append(Check(f"Strona {p}", p * 16 + 14, u16(d, p * 16 + 14), page_sum(d, p)))
    if sum(c.ok for c in rep.checks) < len(rep.checks) // 2:
        rep.problems.append("Większość stron niezgodna - to nie jest EEPROM ME7 95040")
    return rep


def correct(data: bytes) -> bytes:
    if verify(data).problems:
        raise ValueError("To nie wygląda na EEPROM ME7 - korekta zabroniona")
    d = bytearray(data)
    for p, desc in enumerate(PAGES):
        if desc & 1 and p not in READ_ONLY_PAGES:
            d[p * 16 + 14:p * 16 + 16] = page_sum(d, p).to_bytes(2, "little")
    return bytes(d)
