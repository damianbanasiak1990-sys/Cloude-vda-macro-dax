"""Sumy kontrolne Bosch ME7.1 / ME7.5 (VAG, 512 KB i 1 MB).

Algorytmy i wzorce kodu C167 opracowano na podstawie ME7Sum (licencja BSD,
360trev i nyet). Adresy sum nie są zaszyte na stałe: wyszukuje się je w kodzie
maszynowym, tak jak robi to sam sterownik.
"""
from __future__ import annotations

import array
import hashlib
import random
import re
import sys
import zlib

from .base import Check, Report, put32, u16, u32

BASE = 0x800000
FF = 0xFFFFFFFF


def _pattern(needle: str) -> re.Pattern:
    """'E6 F8 .. ..' -> regex bajtowy. 'x?' maskuje młodszy półbajt, '?x' starszy."""
    out = b""
    for t in needle.split():
        if t == "..":
            out += b"[\\x00-\\xff]"
        elif t[1] == "?":
            hi = int(t[0], 16) << 4
            out += b"[\\x%02x-\\x%02x]" % (hi, hi | 15)
        elif t[0] == "?":
            out += b"[" + b"".join(b"\\x%02x" % (h << 4 | int(t[1], 16)) for h in range(16)) + b"]"
        else:
            out += b"\\x%02x" % int(t, 16)
    return re.compile(b"(?=(" + out + b"))", re.S)


def _hits(d: bytes, needle: str) -> list[int]:
    return [m.start() for m in _pattern(needle).finditer(d) if m.start() % 2 == 0]


def _targets(d: bytes, needle: str, lo: int, hi: int) -> list[tuple[int, int]]:
    """Adresy (offset w pliku, miejsce w kodzie) z par mov #lo / mov #seg."""
    out = []
    for i in _hits(d, needle):
        low, high = u16(d, i + 2 * lo), u16(d, i + 2 * hi)
        a = ((high << (14 if high & 0xFE00 else 16)) | low) - BASE
        if 0 < a < len(d):
            out.append((a, i))
    return out


def word_sum(d: bytes, start: int, end: int) -> int:
    w = array.array("H", bytes(d[start:end + 1 - ((end + 1 - start) & 1)]))
    if sys.byteorder == "big":
        w.byteswap()
    return sum(w) & FF


def is_me7(d: bytes) -> bool:
    return len(d) in (0x80000, 0x100000) and u32(d, 0x8008) == 0x20 and u32(d, 0x800C) == 0x38


class ME7:
    name = "Bosch ME7.1/7.5"

    def __init__(self, data: bytes, fix: bool = False):
        self.d = bytearray(data)
        self.fix = fix
        self.rep = Report(self.name)
        self._code = bytes(data)    # wzorce szukamy w niezmienionym kodzie

    def _store(self, name: str, off: int, calc: int, inverse: bool = False) -> None:
        if self.fix:
            put32(self.d, off, calc)
            if inverse:
                put32(self.d, off + 4, ~calc)
        self.rep.checks.append(Check(name, off, u32(self.d, off), calc & FF))
        if inverse:
            self.rep.checks.append(Check(name + " (negacja)", off + 4, u32(self.d, off + 4), ~calc & FF))

    def run(self) -> Report:
        top = u32(self.d, 0x8014)
        if top != BASE + len(self.d) - 1:
            self.rep.problems.append(f"Nagłówek ROMSYS: koniec flash 0x{top:06X} nie pasuje do pliku "
                                     "(inny wariant ME7)")
            return self.rep
        self._romsys()
        self._rsa()
        self._main_data()
        self._pages()
        bg = self._background()
        self._main_program()
        self._multipoint(bg)
        if self.fix:
            # Jedna suma może leżeć w obszarze innej - wynik oceniamy od nowa.
            return ME7(bytes(self.d)).run()
        return self.rep

    # -- ROMSYS ------------------------------------------------------------
    def _romsys(self) -> None:
        d = self.d
        self._store("Start: pierwsze+ostatnie słowo", 0x8038, u16(d, 0x8000) + u16(d, 0xFFFE))
        p, a, b = (u32(d, o) - BASE for o in (0x8010, 0x8030, 0x8034))
        if not all(0 <= x < len(d) - 4 for x in (p, a, b)):
            self.rep.problems.append("Adres sumy strony parametrów poza plikiem")
            return
        self._store("Strona parametrów", p, u16(d, a) + u16(d, b))

    def _pages(self) -> None:
        d, total = self.d, 0
        for lo, hi in ((0, 0x10000), (0x20000, len(d))):
            for a in range(lo, hi, 0x2000):
                total += u16(d, a) + u16(d, a + 0x1FFE)
        self._store("Strony programu", 0x803C, total)

    # -- RSA -----------------------------------------------------------------
    def _rsa(self) -> None:
        c = self._code
        two = _targets(c, "80 00 88 40 E6 F4 .. .. E6 F5 8? 00 88 50", 3, 5)
        one = _targets(c, "E0 44 88 40 E6 F4 .. .. E6 F5 8? 00 88 50", 3, 5)
        if len(two) != 2 or len(one) != 1:
            return      # starsze ME7.1 nie mają podpisu
        (s, _), (n, _), (e, _) = two[0], two[1], one[0]
        if int.from_bytes(c[e:e + 4], "big") != 3 or max(s, n) + 128 > len(c):
            return
        hits = [i for i in _hits(c, "E1 .. .. .. .. F? F2 F4 .. .. F2 F5 .. .. .. F4")
                if c[i + 1] & 0xCF == 0x08]
        if len(hits) != 1:
            self.rep.problems.append("Podpis RSA obecny, ale nie znaleziono zakresów MD5")
            return
        count = (c[hits[0] + 1] >> 4) + 1
        table = u16(c, hits[0] + 8) | 0x10000
        ranges = [(u32(c, table + 4 * i) - BASE, u32(c, table + 16 + 4 * i) - BASE) for i in range(count)]
        if not all(0 <= a <= b < len(c) for a, b in ranges):
            self.rep.problems.append("Zakresy MD5 podpisu RSA poza plikiem")
            return

        def digest() -> int:
            h = hashlib.md5(usedforsecurity=False)
            for a, b in ranges:
                h.update(self.d[a:b + 1])
            return int.from_bytes(h.digest(), "big")

        def signed() -> int:
            mod = int.from_bytes(self.d[n:n + 128], "big")
            m = pow(int.from_bytes(self.d[s:s + 128], "big"), 3, mod) if mod else 0
            blk = m.to_bytes(128, "big")
            return int.from_bytes(blk[-16:], "big") if blk[:2] == b"\x00\x01" else 0

        if self.fix and digest() != signed():
            mod, priv = _keypair()
            self.d[n:n + 128] = mod.to_bytes(128, "big")
            blk = b"\x00\x01" + b"\xFF" * 109 + b"\x00" + digest().to_bytes(16, "big")
            self.d[s:s + 128] = pow(int.from_bytes(blk, "big"), priv, mod).to_bytes(128, "big")
        got, want = signed(), digest()
        # Do raportu trafiają 32 bity skrótu; zgodność liczona jest na całości.
        self.rep.checks.append(Check("Podpis RSA/MD5", s, got & FF,
                                     want & FF if got == want else (got ^ 1) & FF))

    # -- dane główne: CRC32 albo suma bajtów -----------------------------------
    def _main_data(self) -> None:
        c = self._code
        pre = [(a, i) for a, i in _targets(c, "E6 FC .. .. E6 FD 8? 00 E0 ?E DA 00 .. .. F6 F4", 1, 3)]
        starts = [a for a, _ in _targets(c, "E6 F8 .. .. E6 F9 8? 00 F2 F4", 1, 3)]
        ends = [a for a, _ in _targets(c, "10 9B E6 F4 .. .. E6 F5 8? 00 26 F4 .. 00", 2, 4)]
        if not starts or len(starts) != len(ends) or len(starts) > 4 \
                or any(a >= b for a, b in zip(starts, ends)):
            self.rep.problems.append(f"Bloki danych głównych nierozpoznane ({len(starts)}/{len(ends)})")
            return
        blocks = list(zip(starts, ends))
        crcs = [a for a, _ in _targets(c, "F6 F5 .. .. E6 F4 .. .. E6 F5 8? 00 DA 00", 3, 5) if a % 2 == 0]
        csum = [a for a, _ in _targets(c, "E1 0C E6 F4 .. .. E6 F5 8? 00 DA 00", 2, 4) if a % 2 == 0]
        if not csum:
            csum = [a for a, _ in _targets(c, "04 00 E6 F4 .. .. E6 F5 8? 00 DA 00", 2, 4) if a % 2 == 0]
        if len(crcs) == 3 and len(blocks) >= 3:
            where = {0: crcs[0], 1: crcs[1], len(blocks) - 1: crcs[2]}
            seed = 0
            if len(pre) == 1:
                a, i = pre[0]
                seed = zlib.crc32(self.d[a:a + (c[i + 9] >> 4)])
            crc = seed
            for k, (a, b) in enumerate(blocks):
                # z pre-blokiem CRC jest łańcuchowe, bez niego każdy blok liczy się od zera
                crc = zlib.crc32(self.d[a:b + 1], crc if pre else 0)
                if k in where:
                    self._store(f"CRC32 danych, blok {k + 1}", where[k], crc)
        elif len(csum) == 1:
            total = sum(sum(self.d[a:b + 1]) for a, b in blocks)
            self._store("Suma bajtów danych", csum[0], total, inverse=True)
        else:
            self.rep.problems.append("Miejsce sumy danych głównych nierozpoznane")

    # -- suma programu -----------------------------------------------------------
    def _main_program(self) -> None:
        d, c = self.d, self._code
        head = (BASE).to_bytes(4, "little") + (BASE + 0xFBFF).to_bytes(4, "little") \
            + (BASE + 0x20000).to_bytes(4, "little")
        hits = [m.start() for m in re.finditer(re.escape(head), c)
                if m.start() % 2 == 0 and (u32(c, m.start() + 12) & 0xFFF700FF) == BASE + 0xF00FF & 0xFFF700FF]
        final = len(d) - 0x20
        if len(hits) != 1:
            if c[-0x20:-2] == b"\xFF" * 30 and c[-2:] == b"\xA5\xA5":
                self.rep.notes.append("Suma programu nieobecna w tym wariancie")
            else:
                self.rep.problems.append("Deskryptor sumy programu nierozpoznany")
            return
        if u32(c, final) != ~u32(c, final + 4) & FF:
            self.rep.problems.append("Suma programu: brak pary wartość/negacja na końcu flash")
            return
        end = u32(c, hits[0] + 12) - BASE
        calc = word_sum(d, 0, 0xFBFF) + word_sum(d, 0x20000, end)
        self._store("Suma programu", final, calc, inverse=True)

    # -- deskryptory start/koniec/suma/negacja -------------------------------------
    def _descriptor(self, off: int, name: str) -> bool:
        """Zwraca False na końcu tablicy."""
        d = self.d
        a, b, v = u32(d, off), u32(d, off + 4), u32(d, off + 8)
        if a == FF:
            return False
        if a < BASE and b < BASE:       # wewnętrzny ROM procesora - nie ma go w pliku
            if v != ~u32(d, off + 12) & FF:
                self.rep.problems.append(f"{name} @0x{off:X}: uszkodzony deskryptor")
            return True
        a, b = a - BASE, b - BASE
        if not 0 <= a <= b < len(d):
            self.rep.problems.append(f"{name} @0x{off:X}: zakres poza plikiem")
            return False
        self._store(name, off + 8, 0 if a == b else word_sum(d, a, b), inverse=True)
        return True

    def _background(self) -> list[int]:
        c = self._code
        want = (BASE + 0x14000).to_bytes(4, "little")
        anchors = [i for i in range(0x10000, 0x20000 - 16, 2)
                   if c[i:i + 4] == want and u32(c, i + 4) == BASE + i + 15]
        if len(anchors) != 1:
            return []
        offs = [anchors[0]]
        while len(offs) < 4:
            p = offs[0] - 16
            a, b = u32(c, p) - BASE, u32(c, p + 4) - BASE
            if p < 0x10000 or u32(c, p + 8) != ~u32(c, p + 12) & FF \
                    or not 0 <= a < b < len(c) or (b - a) % 2 == 0 or b - a >= 0x10000:
                break
            offs.insert(0, p)
        for o in offs:
            self._descriptor(o, "Suma tła")
        return offs

    def _multipoint(self, background: list[int]) -> None:
        c = self._code

        def find(needle: bytes, first: bool) -> list[int]:
            out = []
            for m in re.finditer(b"(?=" + re.escape(needle) + b")", c[0x10000:]):
                i = m.start() + 0x10000
                if i % 2 or i + 32 > len(c):
                    continue
                if first:
                    if i in background or u32(c, i + 4) == BASE + 0x27FFF:
                        continue
                elif u32(c, i + 8) != ~u32(c, i + 12) & FF:
                    continue
                out.append(i)
            return out

        one = find((BASE + 0x24000).to_bytes(4, "little"), True)
        two = [i for i in find(bytes(4) + (0x3FFF).to_bytes(4, "little"), False)
               if u32(c, i + 24) == ~u32(c, i + 28) & FF]
        if not two:
            two = [i for i in find(BASE.to_bytes(4, "little") + (BASE + 0x3FFF).to_bytes(4, "little"), False)
                   if u32(c, i + 24) == ~u32(c, i + 28) & FF]
        if len(two) != 1:
            self.rep.problems.append(f"Tablica sum wielopunktowych nierozpoznana ({len(two)} trafień)")
            return
        for table in (one if len(one) == 1 else []) + two:
            for k in range(66):
                if not self._descriptor(table + 16 * k, "Suma wielopunktowa"):
                    break


_KEY: tuple[int, int] | None = None


def _prime(rng: random.Random, bits: int) -> int:
    while True:
        p = rng.getrandbits(bits) | 3 << (bits - 2) | 1
        if p % 3 == 2 and all(p % q for q in (5, 7, 11, 13, 17, 19, 23, 29, 31, 37)) \
                and all(_miller_rabin(p, rng.randrange(2, p - 1)) for _ in range(20)):
            return p


def _miller_rabin(n: int, a: int) -> bool:
    s, q = 0, n - 1
    while q % 2 == 0:
        s, q = s + 1, q // 2
    x = pow(a, q, n)
    if x in (1, n - 1):
        return True
    return any((x := x * x % n) == n - 1 for _ in range(s - 1))


def _keypair() -> tuple[int, int]:
    """Stały klucz: ten sam wsad daje zawsze identyczny plik.

    To suma kontrolna w kostiumie RSA, a nie zabezpieczenie - klucz publiczny
    leży w tym samym pliku, więc jego tajność niczego nie chroni.
    """
    global _KEY
    if _KEY is None:
        rng = random.Random(0x4D453753)
        p, q = _prime(rng, 512), _prime(rng, 512)
        _KEY = p * q, pow(3, -1, (p - 1) * (q - 1))
    return _KEY
