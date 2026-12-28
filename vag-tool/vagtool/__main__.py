"""Analiza wsadu bez zmiany pliku: python -m vagtool wsad.bin [--xdf nowy.xdf]"""
import argparse
from pathlib import Path

from .firmware import canframes, mapfinder
from .firmware.checksum.crc16 import ProfileStore
from .firmware.checksum.engine import ChecksumEngine
from .firmware.definitions import save_xdf
from .firmware.image import Image


def main() -> int:
    p = argparse.ArgumentParser(prog="vagtool", description="Analiza wsadu (tylko odczyt)")
    p.add_argument("plik", type=Path)
    p.add_argument("--xdf", type=Path, help="zapisz kandydatów map do NOWEGO pliku XDF")
    a = p.parse_args()
    im = Image.load(a.plik.name, a.plik.read_bytes())
    print(f"{im.name}: {len(im.data)} B, SHA-256 {im.sha}")
    print(f"Procesor: {im.cpu} ({im.cpu_note})\nRodzina: {im.family or 'nierozpoznana'}")
    print(f"Część: {im.part or '-'}  HW: {', '.join(im.hw) or '-'}  SW: {', '.join(im.sw) or '-'}")
    rep = ChecksumEngine(ProfileStore(Path("profile_sum.json"))).verify(im.data, im.part[:9])
    print(f"Sumy [{rep.algorithm}]: {'OK' if rep.ok else 'BŁĄD'} - {rep.summary}")
    maps = mapfinder.find_maps(im.data, im.endian, im.cal_region)
    print(f"\nKandydaci map: {len(maps)}")
    for m in maps:
        print(f"  0x{m.offset:06X} {m.cols:>3}x{m.rows:<3} u{m.bits:<2} wynik {m.score:.2f}  {m.title}")
    print("\nTablice identyfikatorów CAN:")
    for t in canframes.find_tables(im.data, im.endian)[:5]:
        names = list(dict.fromkeys(f"{x['name']}(0x{x['id']:X})" for x in t["ids"]))
        print(f"  0x{t['offset']:06X} [{t['encoding']}] {', '.join(names)}")
    if a.xdf:
        with open(a.xdf, "xb") as f:
            f.write(save_xdf(maps, len(im.data), im.name))
        print(f"\nZapisano {a.xdf}")
    return 0 if rep.ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
