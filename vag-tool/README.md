# VAG Tool - etap 1 (biblioteka i analiza wsadów)

Python 3.9+, bez zewnętrznych zależności. Do pracy ze Scanmatik 2 potrzebny jest
**32-bitowy** Python w Windows, bo `smj2534.dll` jest 32-bitowy.

    python -m vagtool wsad.bin                 # analiza, plik nie jest zmieniany
    python -m vagtool wsad.bin --xdf mapy.xdf  # eksport kandydatów map do TunerPro
    VAG_CORPUS=/ścieżka/ME7Sum/testdata/modified python -m pytest

## Stan

| Moduł | Stan |
| --- | --- |
| Sumy ME7.1/7.5 (CRC32, RSA/MD5, wielopunktowe) | sprawdzone na 5 prawdziwych wsadach |
| Wykrywanie map, XDF, tablice ID CAN | sprawdzone na wsadach ME7; mapy to kandydaci bez pewnych nazw |
| Blokada zapisu, kopie SHA-256, klonowanie map | testy jednostkowe |
| Sumy EDC15, EEPROM 95040 | napisane, bez próby na prawdziwym pliku |
| Sumy TCU ZF 5HP19 | tylko wyszukiwanie kandydatów CRC-16; korekta po potwierdzeniu na 2 oryginałach |
| J2534, KWP1281, KWP2000, TP 2.0, UDS | napisane, **nieuruchomione** - ani na sprzęcie, ani w symulatorze |
| GUI, skaner sieci, panel inżynierski | brak |
| Bootloadery, zapis Flash | brak |

## Układ

    vagtool/j2534      rejestr Windows, ctypes, stałe
    vagtool/protocols  K-Line, KWP1281, KWP2000, TP 2.0, UDS
    vagtool/firmware   identyfikacja, mapy, definicje XDF, ramki CAN, klonowanie
    vagtool/firmware/checksum
    vagtool/safety     blokada zapisu i kopie zapasowe

## Źródła i licencja

GPL-3.0 (katalog `vag-tool`). Wykorzystana wiedza i algorytmy: ME7Sum (BSD),
NefMotoOpenSource (GPL-3.0), EcuSuite/VAGEDCSuite (opis sum EDC15).
