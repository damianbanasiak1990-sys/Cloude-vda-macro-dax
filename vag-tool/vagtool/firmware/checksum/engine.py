"""Wybór algorytmu sum kontrolnych dla wsadu."""
from __future__ import annotations

from . import crc16, edc15, eeprom, me7
from .base import Report


class ChecksumEngine:
    def __init__(self, profiles: crc16.ProfileStore):
        self.profiles = profiles

    def verify(self, data: bytes, family: str = "") -> Report:
        if me7.is_me7(data):
            return me7.ME7(data).run()
        if len(data) == 512:
            return eeprom.verify(data)
        blocks = self.profiles.trusted(family) if family else []
        if blocks:
            return crc16.run(data, blocks)[1]
        if len(data) == 0x80000:
            rep = edc15.verify(data)
            if not rep.problems:
                return rep
        return Report("nieznany", problems=["Brak zweryfikowanego algorytmu sum dla tego wsadu"])

    def correct(self, data: bytes, family: str = "") -> tuple[bytes, Report]:
        if me7.is_me7(data):
            run = me7.ME7(data, fix=True)
            rep = run.run()
            # Deskryptory leżą w sumowanych obszarach; kilka przebiegów domyka zależności.
            for _ in range(3):
                if rep.ok or run.rep.problems:
                    break
                run = me7.ME7(bytes(run.d), fix=True)
                rep = run.run()
            return bytes(run.d), rep
        if len(data) == 512:
            data = eeprom.correct(data)
        elif family and self.profiles.trusted(family):
            data = crc16.run(data, self.profiles.trusted(family), fix=True)[0]
        elif len(data) == 0x80000:
            data = edc15.correct(data)
        else:
            raise ValueError("Brak zweryfikowanego algorytmu sum - korekta zabroniona")
        return data, self.verify(data, family)
