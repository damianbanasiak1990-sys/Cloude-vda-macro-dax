"""Twarda blokada zapisu.

Każda funkcja, która cokolwiek zmienia w sterowniku, wymaga obiektu `Permit`.
Permit wydaje tylko `SafetyGate.authorize` i jest on:
  * jednorazowy i ważny 2 minuty,
  * związany z konkretnym celem i SHA-256 dokładnie tych danych,
  * wydawany dopiero po kopii zapasowej, sprawdzeniu sum i napięcia.
Nie ma opcji „pomiń”.
"""
from __future__ import annotations

import hashlib
import hmac
import json
import re
import time
from datetime import datetime
from pathlib import Path


class SafetyError(Exception):
    pass


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


class Permit:
    TTL = 120.0
    _issuer = object()

    def __init__(self, issuer, target: str, digest: str):
        if issuer is not Permit._issuer:
            raise SafetyError("Zgodę na zapis wydaje wyłącznie SafetyGate")
        self.target, self.digest = target, digest
        self.expires = time.monotonic() + self.TTL
        self.used = False

    def consume(self, target: str, data: bytes) -> None:
        if self.used:
            raise SafetyError("Zgoda na zapis została już wykorzystana")
        if time.monotonic() > self.expires:
            raise SafetyError("Zgoda na zapis wygasła")
        if target != self.target or not hmac.compare_digest(sha256(data), self.digest):
            raise SafetyError("Zgoda dotyczy innego celu lub innych danych")
        self.used = True


class SafetyGate:
    MIN_V, MAX_V = 12.0, 15.0
    UNLOCK_TTL = 300.0

    def __init__(self, workdir: Path):
        self.workdir = Path(workdir)
        self.backups = self.workdir / "backup"
        self._unlocked_until = 0.0

    @property
    def unlocked(self) -> bool:
        return time.monotonic() < self._unlocked_until

    def unlock(self, phrase: str) -> None:
        if phrase.strip().upper() != "ODBLOKUJ ZAPIS":
            raise SafetyError("Aby odblokować zapis, wpisz dokładnie: ODBLOKUJ ZAPIS")
        self._unlocked_until = time.monotonic() + self.UNLOCK_TTL

    def lock(self) -> None:
        self._unlocked_until = 0.0

    # --- pliki ------------------------------------------------------------
    def save_new(self, folder: str, name: str, data: bytes) -> Path:
        """Zapis wyłącznie do nowego pliku; istniejące nigdy nie są nadpisywane."""
        d = self.workdir / folder
        d.mkdir(parents=True, exist_ok=True)
        safe = re.sub(r"[^\w.\-]+", "_", Path(name).name).strip("._") or "plik"
        stem, dot, ext = safe.rpartition(".")
        if not dot:
            stem, ext = safe, "bin"
        stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
        for i in range(1000):
            path = d / f"{stem}_{stamp}{f'-{i}' if i else ''}.{ext}"
            try:
                with open(path, "xb") as f:
                    f.write(data)
                return path
            except FileExistsError:
                continue
        raise SafetyError("Nie udało się utworzyć nowego pliku")

    def backup(self, target: str, data: bytes) -> Path:
        ext = "json" if data[:1] == b"{" else "bin"
        path = self.save_new("backup", f"{target}.{ext}", data)
        digest = sha256(data)
        if sha256(path.read_bytes()) != digest:
            raise SafetyError("Kopia zapasowa na dysku różni się od odczytu")
        with open(path.with_name(path.name + ".sha256"), "x", encoding="ascii") as f:
            f.write(f"{digest}  {path.name}\n")
        return path

    # --- autoryzacja --------------------------------------------------------
    def _common(self, voltage: float | None) -> None:
        if not self.unlocked:
            raise SafetyError("Zapis jest zablokowany (tryb tylko do odczytu)")
        if voltage is None:
            raise SafetyError("Nie udało się zmierzyć napięcia - zapis zabroniony")
        if not self.MIN_V <= voltage <= self.MAX_V:
            raise SafetyError(f"Napięcie {voltage:.1f} V poza zakresem "
                              f"{self.MIN_V:.1f}-{self.MAX_V:.1f} V")

    def authorize_image(self, target: str, current: bytes, new: bytes, voltage: float | None,
                        verify) -> tuple[Permit, Path]:
        """Zgoda na zapis pamięci. `current` to świeży odczyt ze sterownika.

        Algorytm sum musi najpierw poprawnie rozpoznać oryginał; dopiero wtedy
        wolno mu ufać przy pliku zmienionym.
        """
        self._common(voltage)
        if len(current) != len(new):
            raise SafetyError(f"Rozmiar pliku {len(new)} B różni się od pamięci {len(current)} B")
        if current == new:
            raise SafetyError("Plik jest identyczny z zawartością sterownika")
        backup = self.backup(target, current)
        before, after = verify(current), verify(new)
        if not before.ok:
            raise SafetyError("Sumy kontrolne ORYGINAŁU nie zgadzają się z żadnym znanym algorytmem "
                              f"({before.summary}). Kopia: {backup.name}")
        if after.algorithm != before.algorithm:
            raise SafetyError("Plik ma inny typ sum kontrolnych niż sterownik")
        if not after.ok:
            raise SafetyError(f"Błędne sumy kontrolne w pliku: {after.summary}")
        return Permit(Permit._issuer, target, sha256(new)), backup

    def authorize_value(self, target: str, current: dict, new: bytes,
                        voltage: float | None) -> tuple[Permit, Path]:
        """Zgoda na kodowanie/adaptację: kopia poprzedniej wartości zamiast obrazu pamięci."""
        self._common(voltage)
        snap = {"target": target, "time": datetime.now().isoformat(timespec="seconds"),
                "before": current, "after_hex": new.hex()}
        path = self.backup(target, json.dumps(snap, ensure_ascii=False, indent=1).encode())
        return Permit(Permit._issuer, target, sha256(new)), path
