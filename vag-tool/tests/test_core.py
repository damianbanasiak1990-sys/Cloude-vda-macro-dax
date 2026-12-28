"""Wsady nie są w repozytorium. Testy na prawdziwych plikach wymagają zmiennej
VAG_CORPUS wskazującej katalog testdata/modified z projektu ME7Sum."""
import os
from pathlib import Path

import pytest

from vagtool.firmware import definitions as D
from vagtool.firmware import mapfinder
from vagtool.firmware.checksum import eeprom, me7
from vagtool.firmware.checksum.base import Check, Report
from vagtool.firmware.cloner import clone
from vagtool.firmware.image import Image
from vagtool.safety.gate import Permit, SafetyError, SafetyGate

CORPUS = sorted(Path(os.environ.get("VAG_CORPUS", "/brak")).glob("*.bin"))
good = lambda d: Report("t", [Check("x", 0, 1, 1)])  # noqa: E731
bad = lambda d: Report("t", [Check("x", 0, 1, 2)])  # noqa: E731


@pytest.mark.skipif(not CORPUS, reason="brak VAG_CORPUS")
@pytest.mark.parametrize("path", CORPUS, ids=lambda p: p.name)
def test_me7_real_files(path):
    d = path.read_bytes()
    assert me7.ME7(d).run().ok
    b = bytearray(d)
    b[0x14A40] ^= 5
    assert not me7.ME7(bytes(b)).run().ok
    assert me7.ME7(bytes(b), fix=True).run().ok
    maps = mapfinder.find_maps(d, "little", (0x10000, 0x20000))
    assert any(m.name.startswith("MLHFM") for m in maps)
    assert all(D.write_map(d, m, D.read_map(d, m)["z"])[0] == d for m in maps)
    back, skipped = D.load_xdf(D.save_xdf(maps, len(d), "t"))
    assert not skipped and [D.read_map(d, m) for m in back] == [D.read_map(d, m) for m in maps]


def test_gate(tmp_path):
    g = SafetyGate(tmp_path)
    old, new = b"\x01" * 64, b"\x02" * 64
    with pytest.raises(SafetyError):
        g.authorize_image("ecu", old, new, 12.6, good)      # blokada domyślna
    g.unlock("odblokuj zapis")
    for args in ((old, new, 11.0, good), (old, new, None, good), (old, new, 12.6, bad),
                 (old, new, 12.6, lambda d: good(d) if d == old else bad(d)), (old, new[:-1], 12.6, good)):
        with pytest.raises(SafetyError):
            g.authorize_image("ecu", *args)
    permit, backup = g.authorize_image("ecu", old, new, 12.6, good)
    assert backup.read_bytes() == old and backup.with_name(backup.name + ".sha256").exists()
    with pytest.raises(SafetyError):
        permit.consume("ecu", old)
    permit.consume("ecu", new)
    with pytest.raises(SafetyError):
        permit.consume("ecu", new)
    with pytest.raises(SafetyError):
        Permit(object(), "ecu", "x")
    assert g.save_new("out", "a.bin", b"1") != g.save_new("out", "a.bin", b"2")


def test_eeprom_checksum():
    d = bytearray(512)
    for p in range(32):
        d[p * 16 + 14:p * 16 + 16] = eeprom.page_sum(d, p).to_bytes(2, "little")
    assert eeprom.verify(d).ok
    d[0x35] = 7
    assert not eeprom.verify(d).ok and eeprom.verify(eeprom.correct(bytes(d))).ok


def test_clone_rejects_other_axis():
    m = D.MapDef("A", 0x20, 4, 1, x=D.Axis(0x10, 4))
    a = bytearray(0x400)
    a[0x10:0x14], a[0x20:0x24] = b"\1\2\3\4", b"\5\6\7\x08"
    src = Image.load("a", bytes(a))
    b = bytearray(a)
    b[0x20:0x24] = bytes(4)
    out, _ = clone(src, Image.load("b", bytes(b)), [(m, m)], True)
    assert out == bytes(a)
    with pytest.raises(ValueError):                 # nieznana wersja bez osobnej definicji
        clone(src, Image.load("b", bytes(b)), [(m, m)], False)
    b[0x13] = 9
    with pytest.raises(ValueError):
        clone(src, Image.load("b", bytes(b)), [(m, m)], True)


def test_linear_equations():
    assert D.linear("0.75*X-48") == (0.75, -48) and D.linear("X/4") == (0.25, 0)
    with pytest.raises(ValueError):
        D.linear("X*X")
