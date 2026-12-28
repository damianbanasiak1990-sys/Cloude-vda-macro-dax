"""Heurystyczne wykrywanie map z osiami zapisanymi w miejscu.

Rozpoznawane układy:
  u8   [nx][ny][oś x][oś y][dane]           typowy KF_ Bosch ME7 (dane 8 lub 16 bit)
  u16  [nx][ny][oś x][oś y][dane]           warianty 16-bitowe LE/BE
  id   [id][nx][oś x][id][ny][oś y][dane]   Bosch EDC15 (u16 LE)
  kl   [n][oś][dane]                        krzywa 1D

Wynik to KANDYDACI. Nazw map nie da się wiarygodnie odgadnąć - podaje je
dopiero definicja (XDF/JSON) dla konkretnej wersji oprogramowania.
"""
from __future__ import annotations

from .definitions import Axis, MapDef, read_raw


def _runs(d: bytes, w: int, endian: str) -> list[int]:
    """runs[i] = ile kolejnych, ściśle rosnących słów zaczyna się w bajcie i."""
    n = len(d)
    r = [1] * (n + w)
    if w == 1:
        for i in range(n - 2, -1, -1):
            if d[i] < d[i + 1]:
                r[i] = r[i + 1] + 1
        return r
    hi, lo = (1, 0) if endian == "little" else (0, 1)
    for i in range(n - 4, -1, -1):
        if d[i + hi] << 8 | d[i + lo] < d[i + 2 + hi] << 8 | d[i + 2 + lo]:
            r[i] = r[i + 2] + 1
    return r


def smoothness(v: list[int], cols: int, rows: int) -> float:
    """0..1; prawdziwe mapy zmieniają się płynnie, przypadkowe bajty - nie."""
    lo, hi = min(v), max(v)
    if hi == lo or len(set(v)) < 4:
        return 0.0
    diffs = [abs(v[i] - v[i + 1]) for i in range(len(v) - 1) if (i + 1) % cols]
    diffs += [abs(v[i] - v[i + cols]) for i in range(len(v) - cols)]
    return max(0.0, 1.0 - 4.0 * sum(diffs) / len(diffs) / (hi - lo))


def _guess_axis(vals: list[int], bits: int) -> tuple[float, str]:
    """Skala tylko wtedy, gdy zakres jednoznacznie przypomina obroty."""
    for f in ((40.0,) if bits == 8 else (0.25, 1.0)):
        a, b = vals[0] * f, vals[-1] * f
        if a <= 1500 and 4000 <= b <= 8200 and len(vals) >= 6:
            return f, "rpm?"
    return 1.0, ""


def find_maps(d: bytes, endian: str = "little", region: tuple[int, int] | None = None,
              min_score: float = 0.55) -> list[MapDef]:
    lo, hi = region or (0, len(d))
    seg = d[lo:hi]
    n = len(seg)
    r8, r16 = _runs(seg, 1, endian), _runs(seg, 2, endian)
    found: list[MapDef] = []

    def word(i: int) -> int:
        return int.from_bytes(seg[i:i + 2], endian)

    def add(kind: str, start: int, ax: int, nx: int, ay: int | None, ny: int, z: int, aw: int, zw: int):
        if z + nx * ny * zw > n:
            return
        v = read_raw(seg, z, nx * ny, zw * 8, False, endian)
        s = smoothness(v, nx, ny)
        if s < min_score:
            return
        fx, ux = _guess_axis(read_raw(seg, ax, nx, aw * 8, False, endian), aw * 8)
        y = Axis()
        if ay is not None:
            fy, uy = _guess_axis(read_raw(seg, ay, ny, aw * 8, False, endian), aw * 8)
            y = Axis(ay + lo, ny, aw * 8, factor=fy, unit=uy)
        # większa mapa z poprawnymi osiami jest mniej prawdopodobna przypadkiem
        score = round(s * (1 - 1 / (nx * ny) ** 0.5), 3)
        hint = f"układ {kind}, blok 0x{start + lo:X}-0x{z + nx * ny * zw + lo - 1:X}"
        if all(v[i] <= v[i + 1] for i in range(len(v) - 1) if (i + 1) % nx):
            hint += "; dane rosną wzdłuż osi X"
        found.append(MapDef(f"{'KF' if ny > 1 else 'KL'}_{z + lo:05X}", z + lo, nx, ny, zw * 8, False,
                            endian, x=Axis(ax + lo, nx, aw * 8, factor=fx, unit=ux), y=y,
                            title=f"Kandydat {nx}x{ny} @0x{z + lo:X}", source="kandydat",
                            score=score, hint=hint))

    for i in range(n - 8):
        nx, ny = seg[i], seg[i + 1]
        if 4 <= nx <= 32:
            if 3 <= ny <= 32 and r8[i + 2] >= nx and r8[i + 2 + nx] >= ny:
                z = i + 2 + nx + ny
                add("u8/u8", i, i + 2, nx, i + 2 + nx, ny, z, 1, 1)
                z += z + lo & 1
                add("u8/u16", i, i + 2, nx, i + 2 + nx, ny, z, 1, 2)
            if nx >= 6 and r8[i + 1] >= nx:
                add("kl u8", i, i + 1, nx, None, 1, i + 1 + nx, 1, 1)
        if (i + lo) & 1:
            continue
        a, b = word(i), word(i + 2)
        if 4 <= a <= 32:
            if 3 <= b <= 32 and r16[i + 4] >= a and i + 4 + 2 * a < n and r16[i + 4 + 2 * a] >= b:
                z = i + 4 + 2 * (a + b)
                add("u16/u16", i, i + 4, a, i + 4 + 2 * a, b, z, 2, 2)
                add("u16/u8", i, i + 4, a, i + 4 + 2 * a, b, z, 2, 1)
            if a >= 6 and r16[i + 2] >= a:
                add("kl u16", i, i + 2, a, None, 1, i + 2 + 2 * a, 2, 2)
        if a >= 0x100 and 4 <= b <= 32 and r16[i + 4] >= b:
            j = i + 4 + 2 * b
            if j + 4 < n and word(j) >= 0x100 and 3 <= (m := word(j + 2)) <= 32 and r16[j + 4] >= m:
                add("EDC15 id", i, i + 4, b, j + 4, m, j + 4 + 2 * m, 2, 2)

    # Linearyzacja przepływomierza ME7: 512 słów, nigdy nie maleje, bez osi.
    # „Koniec płaskich/rosnących” liczony od tyłu, żeby nie sprawdzać 512 słów w każdym miejscu.
    nd = [1] * (n + 2)
    for i in range(n - 4, -1, -1):
        if word(i) <= word(i + 2):
            nd[i] = nd[i + 2] + 1
    i = (lo & 1)
    while i < n - 1024:
        if nd[i] >= 512 and word(i + 1022) - word(i) > 8000 and nd[i] < 700:
            v = read_raw(seg, i, 512, 16, False, endian)
            if len(set(v)) > 200:
                best = MapDef(f"MLHFM_{i + lo:05X}", i + lo, 512, 1, 16, False, endian,
                              title="Kandydat: linearyzacja przepływomierza (MLHFM, 512 punktów)",
                              x=Axis(None, 512, factor=1.0, unit="krok napięcia"),
                              source="kandydat", score=0.95,
                              hint="512 niemalejących słów; początek tabeli może być przesunięty "
                                   f"o maks. {nd[i] - 512} słów")
                found.append(best)
                i += 1024
                continue
        i += 2

    # Nakładające się trafienia: zostaje najlepsze.
    found.sort(key=lambda m: -m.score * (m.cols * m.rows) ** 0.25)
    used = bytearray(n)
    out = []
    for m in found:
        a, b = m.offset - lo, m.offset - lo + m.size
        ax = m.x.offset - lo if m.x.offset is not None else a
        if not any(used[ax:b]):
            used[ax:b] = b"\x01" * (b - ax)
            out.append(m)
    return sorted(out, key=lambda m: m.offset)
