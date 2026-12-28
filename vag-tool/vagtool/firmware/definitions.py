"""Definicje map: wspólny model, import/eksport TunerPro XDF i JSON."""
from __future__ import annotations

import re
import struct
import xml.etree.ElementTree as ET
from dataclasses import asdict, dataclass, field


@dataclass
class Axis:
    offset: int | None = None       # None = oś opisana wartościami `values`
    count: int = 1
    bits: int = 8
    signed: bool = False
    factor: float = 1.0
    add: float = 0.0
    unit: str = ""
    values: list[float] = field(default_factory=list)


@dataclass
class MapDef:
    name: str
    offset: int
    cols: int
    rows: int
    bits: int = 8
    signed: bool = False
    endian: str = "little"
    factor: float = 1.0
    add: float = 0.0
    unit: str = ""
    x: Axis = field(default_factory=Axis)
    y: Axis = field(default_factory=Axis)
    title: str = ""
    source: str = "definicja"       # "definicja" albo "kandydat" (heurystyka)
    score: float = 1.0
    hint: str = ""

    @property
    def cell(self) -> int:
        return self.bits // 8

    @property
    def size(self) -> int:
        return self.cols * self.rows * self.cell

    @property
    def dim(self) -> str:
        return "wartość" if self.cols * self.rows == 1 else "1D" if min(self.cols, self.rows) == 1 else "2D/3D"

    def to_json(self) -> dict:
        return {**asdict(self), "size": self.size, "dim": self.dim}

    @classmethod
    def from_json(cls, j: dict) -> "MapDef":
        keep = {k: v for k, v in j.items() if k in cls.__dataclass_fields__}
        keep["x"], keep["y"] = Axis(**keep.get("x") or {}), Axis(**keep.get("y") or {})
        m = cls(**keep)
        m.check()
        return m

    def check(self) -> None:
        if self.bits not in (8, 16, 32) or self.endian not in ("little", "big") or not self.factor \
                or self.cols < 1 or self.rows < 1 or self.offset < 0 or self.size > 1 << 20:
            raise ValueError(f"Niepoprawna definicja mapy „{self.name}”")


def read_raw(d: bytes, off: int, n: int, bits: int, signed: bool, endian: str) -> list[int]:
    w = bits // 8
    if off < 0 or off + n * w > len(d):
        raise ValueError(f"Zakres 0x{off:X}+{n * w} poza plikiem")
    code = {1: "b", 2: "h", 4: "i"}[w]
    return list(struct.unpack_from(("<" if endian == "little" else ">") + str(n)
                                   + (code if signed else code.upper()), d, off))


def read_axis(d: bytes, a: Axis, endian: str) -> list[float]:
    if a.offset is None:
        return a.values or [float(i) for i in range(a.count)]
    return [round(v * a.factor + a.add, 4) for v in read_raw(d, a.offset, a.count, a.bits, a.signed, endian)]


def read_map(d: bytes, m: MapDef) -> dict:
    raw = read_raw(d, m.offset, m.cols * m.rows, m.bits, m.signed, m.endian)
    val = [round(v * m.factor + m.add, 4) for v in raw]
    return {"x": read_axis(d, m.x, m.endian), "y": read_axis(d, m.y, m.endian),
            "z": [val[r * m.cols:(r + 1) * m.cols] for r in range(m.rows)]}


def write_map(d: bytes, m: MapDef, z: list[list[float]]) -> tuple[bytes, int]:
    """Nowa kopia wsadu ze zmienioną mapą oraz liczba komórek obciętych do zakresu typu."""
    if len(z) != m.rows or any(len(r) != m.cols for r in z):
        raise ValueError("Wymiary tabeli nie pasują do mapy")
    old = read_raw(d, m.offset, m.cols * m.rows, m.bits, m.signed, m.endian)
    lo, hi = (-(1 << m.bits - 1), (1 << m.bits - 1) - 1) if m.signed else (0, (1 << m.bits) - 1)
    raw, clipped = [], 0
    for v, o in zip((v for r in z for v in r), old):
        v = float(v)
        if v != v or v in (float("inf"), float("-inf")):
            raise ValueError("Tabela zawiera wartość nieliczbową")
        # Komórki, których użytkownik nie ruszył, zostają bajt w bajt takie same.
        q = o if v == round(o * m.factor + m.add, 4) else round((v - m.add) / m.factor)
        c = min(hi, max(lo, q))
        clipped += c != q
        raw.append(c)
    code = {1: "b", 2: "h", 4: "i"}[m.cell]
    out = bytearray(d)
    struct.pack_into(("<" if m.endian == "little" else ">") + str(len(raw))
                     + (code if m.signed else code.upper()), out, m.offset, *raw)
    return bytes(out), clipped


# --- XDF --------------------------------------------------------------------
_NUM = r"[-+]?\d*\.?\d+(?:[eE][-+]?\d+)?"


def linear(eq: str) -> tuple[float, float]:
    """Równanie XDF -> (współczynnik, przesunięcie). Tylko wzory liniowe, bez eval."""
    e = (eq or "X").replace(" ", "").replace(",", ".").upper()
    while e.startswith("(") and e.endswith(")") and e[1:-1].count("(") == e[1:-1].count(")") == 0:
        e = e[1:-1]
    e = re.sub(r"\(([^()+]*?X[^()+]*?)\)", r"\1", e)
    m = re.fullmatch(rf"(?:({_NUM})\*)?X((?:[*/]{_NUM})*)([+-]{_NUM})?", e)
    if not m:
        raise ValueError(f"Nieliniowe równanie: {eq}")
    f = float(m[1] or 1)
    for op, n in re.findall(rf"([*/])({_NUM})", m[2]):
        f = f * float(n) if op == "*" else f / float(n)
    return f, float(m[3] or 0)


def _int(s: str | None, default: int = 0) -> int:
    return int(s, 0) if s else default


def _axis(node, big: bool, base: int) -> tuple[Axis, int]:
    a = Axis()
    flags = 0
    if node is None:
        return a, flags
    a.unit = (node.findtext("units") or "").strip()
    e = node.find("EMBEDDEDDATA")
    a.count = max(1, _int(node.findtext("indexcount"), 1))
    if e is not None:
        flags = _int(e.get("mmedtypeflags"))
        a.bits = _int(e.get("mmedelementsizebits"), 8)
        a.signed = bool(flags & 1)
        if e.get("mmedaddress"):
            a.offset = _int(e.get("mmedaddress")) + base
    if a.offset is None:
        vals = []
        for lab in node.findall("LABEL"):
            try:
                vals.append(float((lab.get("value") or "").replace(",", ".")))
            except ValueError:
                vals.append(float(len(vals)))
        a.values = vals if len(vals) == a.count else []
    math = node.find("MATH")
    a.factor, a.add = linear(math.get("equation") if math is not None else "X")
    return a, flags


def load_xdf(text: bytes) -> tuple[list[MapDef], list[str]]:
    """Zwraca mapy i listę pominiętych pozycji (np. nieliniowe wzory)."""
    if b"<!DOCTYPE" in text or b"<!ENTITY" in text:
        raise ValueError("XDF z DOCTYPE/ENTITY nie jest obsługiwany")
    root = ET.fromstring(text)
    bo = root.find(".//BASEOFFSET")
    base = 0
    if bo is not None:
        base = _int(bo.get("offset")) * (-1 if bo.get("subtract") == "1" else 1)
    df = root.find(".//DEFAULTS")
    big_default = df is not None and df.get("lsbfirst") == "0"
    out, skipped = [], []
    for t in list(root.iter("XDFTABLE")) + list(root.iter("XDFCONSTANT")):
        title = (t.findtext("title") or "?").strip()
        try:
            if t.tag == "XDFCONSTANT":
                z, flags = _axis(t, big_default, base)
                x, y = Axis(), Axis()
            else:
                ax = {a.get("id"): a for a in t.findall("XDFAXIS")}
                x, fx = _axis(ax.get("x"), big_default, base)
                y, fy = _axis(ax.get("y"), big_default, base)
                z, flags = _axis(ax.get("z"), big_default, base)
            if z.offset is None:
                raise ValueError("brak adresu")
            if flags & 4:
                raise ValueError("układ kolumnowy nieobsługiwany")
            # flaga 2 odwraca kolejność bajtów względem domyślnej
            big = big_default != bool(flags & 2)
            m = MapDef(title.split()[0] if title.split() else "?", z.offset, x.count, y.count, z.bits,
                       z.signed, "big" if big else "little", z.factor, z.add, z.unit, x, y, title)
            m.check()
            out.append(m)
        except (ValueError, ZeroDivisionError) as e:
            skipped.append(f"{title}: {e}")
    return out, skipped


def save_xdf(maps: list[MapDef], size: int, title: str) -> bytes:
    root = ET.Element("XDFFORMAT", version="1.60")
    h = ET.SubElement(root, "XDFHEADER")
    ET.SubElement(h, "deftitle").text = title
    ET.SubElement(h, "BASEOFFSET", offset="0", subtract="0")
    ET.SubElement(h, "DEFAULTS", datasizeinbits="8", sigdigits="4", outputtype="1", signed="0",
                  lsbfirst="1", float="0")
    ET.SubElement(h, "REGION", type="0xFFFFFFFF", startaddress="0x0", size=hex(size), regionflags="0x0",
                  name="Binary", desc="")

    def emb(parent, off, bits, signed, endian, count_r, count_c):
        at = {"mmedelementsizebits": str(bits), "mmedmajorstridebits": "0", "mmedminorstridebits": "0",
              "mmedtypeflags": hex((1 if signed else 0) | (2 if endian == "big" else 0))}
        if off is not None:
            at.update(mmedaddress=hex(off), mmedrowcount=str(count_r), mmedcolcount=str(count_c))
        ET.SubElement(parent, "EMBEDDEDDATA", at)

    for i, m in enumerate(maps):
        t = ET.SubElement(root, "XDFTABLE", uniqueid=hex(0x1000 + i), flags="0x0")
        ET.SubElement(t, "title").text = m.title or m.name
        if m.hint:
            ET.SubElement(t, "description").text = m.hint
        for key, a in (("x", m.x), ("y", m.y)):
            n = ET.SubElement(t, "XDFAXIS", id=key)
            emb(n, a.offset, a.bits, a.signed, m.endian, 1, a.count)
            ET.SubElement(n, "units").text = a.unit
            ET.SubElement(n, "indexcount").text = str(m.cols if key == "x" else m.rows)
            for k, v in enumerate(a.values if a.offset is None else []):
                ET.SubElement(n, "LABEL", index=str(k), value=str(v))
            _math(n, a.factor, a.add)
        n = ET.SubElement(t, "XDFAXIS", id="z")
        emb(n, m.offset, m.bits, m.signed, m.endian, m.rows, m.cols)
        ET.SubElement(n, "units").text = m.unit
        _math(n, m.factor, m.add)
    ET.indent(root)
    return b'<?xml version="1.0" encoding="UTF-8"?>\n' + ET.tostring(root, encoding="utf-8")


def _math(node, f: float, a: float) -> None:
    ET.SubElement(ET.SubElement(node, "MATH", equation=f"{f!r}*X{'+' if a >= 0 else '-'}{abs(a)!r}"),
                  "VAR", id="X")
