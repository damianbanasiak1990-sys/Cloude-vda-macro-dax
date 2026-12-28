"""Wykrywanie sterowników J2534 04.04 w rejestrze Windows."""
from __future__ import annotations

import sys
from dataclasses import dataclass


@dataclass(frozen=True)
class DriverInfo:
    name: str
    vendor: str
    dll: str

    @property
    def is_scanmatik(self) -> bool:
        return "smj2534" in self.dll.lower() or "scanmatik" in (self.name + self.vendor).lower()


# Druga ścieżka obsługuje 32-bitowy Windows, gdzie WOW6432Node nie istnieje.
PATHS = (r"SOFTWARE\WOW6432Node\PassThruSupport.04.04", r"SOFTWARE\PassThruSupport.04.04")


def list_drivers() -> list[DriverInfo]:
    if sys.platform != "win32":
        return []
    import winreg

    found: dict[str, DriverInfo] = {}
    for path in PATHS:
        try:
            root = winreg.OpenKey(winreg.HKEY_LOCAL_MACHINE, path)
        except OSError:
            continue
        with root:
            for i in range(winreg.QueryInfoKey(root)[0]):
                name = winreg.EnumKey(root, i)
                with winreg.OpenKey(root, name) as key:
                    def value(field: str, default: str = "") -> str:
                        try:
                            return str(winreg.QueryValueEx(key, field)[0])
                        except OSError:
                            return default
                    dll = winreg.ExpandEnvironmentStrings(value("FunctionLibrary"))
                    if dll:
                        found.setdefault(dll.lower(), DriverInfo(value("Name", name), value("Vendor"), dll))
    return sorted(found.values(), key=lambda d: (not d.is_scanmatik, d.name))
