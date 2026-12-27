# Generator kodu DAX · VBA · SQL

Aplikacja w przeglądarce: opisujesz słowami, czego potrzebujesz, a Claude pisze kod **DAX, VBA, SQL, Power Query (M), formuły Excela, ABAP, PySpark lub KQL**, dopasowany do programu: Excel, Power BI, SAP, Azure SQL, Microsoft Fabric albo baza danych.

**▶ Pełna wersja na claude.ai (z generowaniem kodu): [https://claude.ai/artifact/4s9jCKJQybaZEos49KS3kv](https://claude.ai/artifact/4s9jCKJQybaZEos49KS3kv)**
Wymaga zalogowania się na claude.ai. Kod jest generowany w ramach Twojego konta Claude.

**▶ Wersja na GitHub Pages: [https://damianbanasiak1990-sys.github.io/Cloude-vda-macro-dax/](https://damianbanasiak1990-sys.github.io/Cloude-vda-macro-dax/)**
Działają biblioteki przykładów, szablony i historia, bez generowania kodu i analizy zdjęć.

![Generator](docs/podglad-generator.png)

## Co potrafi

- **Generator.** Wybierasz program i język (albo „Automatycznie”) i opisujesz zadanie. Możesz też wrzucić **zdjęcie lub zrzut ekranu** tego, co chcesz uzyskać, np. raportu, tabeli albo szkicu z kartki. Wynik możesz dalej poprawiać zwykłymi słowami.
- **Sprawdź i dopisz.**
  - **Wyjaśnij błąd:** wrzucasz zrzut ekranu z błędem, a Claude prostymi słowami tłumaczy, co się stało i jak to naprawić.
  - **Sprawdź i popraw:** Claude szuka błędów w Twoim kodzie i je poprawia.
  - **Dopisz dalej:** Claude pisze kolejne wiersze kodu.
  - **Zamień format:** Claude przepisuje kod na inny język albo porządkuje jego formatowanie.
- **Biblioteki przykładów:** DAX, SQL (w tym SAP HANA i ABAP), VBA oraz Azure i Fabric, każda na poziomie podstawowym i rozszerzonym. Kod można kopiować albo przenieść do generatora, żeby go dopasować do swoich danych.
- **Moje szablony:** zapisany opis Twoich tabel i kolumn oraz zasad pisania kodu, dołączany do każdego zapytania.
- **Tryb Szybki i Dokładny**, podgląd kodu w trakcie pisania, historia, dyktowanie głosem i interfejs po polsku lub angielsku.

## Jak uruchomić

Aplikacja to trzy pliki: `index.html`, `app.js` i `lib.js`. Nie wymaga instalacji ani budowania.

- **Pełna wersja, z generowaniem kodu:** działa jako [artefakt na claude.ai](https://claude.ai/artifact/4s9jCKJQybaZEos49KS3kv). Do rozmowy z Claude używa `window.claude` (`sample`), do zapisywania szablonów `db` i `user`, a do dyktowania `dictation`.
- **Zwykły serwer, np. [GitHub Pages](https://damianbanasiak1990-sys.github.io/Cloude-vda-macro-dax/), albo otwarcie pliku na dysku:** działają biblioteki przykładów, szablony (zapisywane w przeglądarce) i historia. Przycisk „Napisz kod” pokaże wtedy informację, że generowanie działa tylko na claude.ai.

```bash
# podgląd lokalnie
python3 -m http.server 8000   # potem otwórz http://localhost:8000
```

## Struktura

| Plik | Co zawiera |
|---|---|
| `index.html` | Układ strony i style |
| `app.js` | Logika: generator, „Sprawdź i dopisz”, szablony, historia, podświetlanie składni, tłumaczenia PL/EN |
| `lib.js` | Biblioteki przykładów (`window.LIB`) |

---

## English

A browser app where you describe what you need in plain words and Claude writes **DAX, VBA, SQL, Power Query (M), Excel formulas, ABAP, PySpark or KQL** for Excel, Power BI, SAP, Azure SQL, Microsoft Fabric or a database.

**▶ Full version on claude.ai (with code generation): [https://claude.ai/artifact/4s9jCKJQybaZEos49KS3kv](https://claude.ai/artifact/4s9jCKJQybaZEos49KS3kv)**: requires signing in to claude.ai; code is generated using your own Claude account.

**▶ GitHub Pages version: [https://damianbanasiak1990-sys.github.io/Cloude-vda-macro-dax/](https://damianbanasiak1990-sys.github.io/Cloude-vda-macro-dax/)**: example libraries, templates and history, without code generation or image analysis.

You can also:
- **Attach a photo of the result you want** in the generator.
- **Add a screenshot of an error** to get a plain-language explanation and a fix.
- **Check, continue or convert existing code.**
- **Browse example libraries** at basic and advanced levels.

**Running it:** code generation works when the app runs as an artifact on claude.ai. Served anywhere else, the example libraries, templates and history still work.

## Opinie i zgłoszenia / Feedback

Coś nie działa, masz pomysł albo chcesz podzielić się opinią? **[Dodaj zgłoszenie](https://github.com/damianbanasiak1990-sys/Cloude-vda-macro-dax/issues/new/choose)** i wybierz: 🐞 Błąd, 💡 Pomysł albo 💬 Opinia. Ten sam przycisk jest na dole strony w aplikacji. Zgłoszenia są publiczne, więc nie wklejaj haseł ani danych firmy.

Found a bug or have an idea? **[Open an issue](https://github.com/damianbanasiak1990-sys/Cloude-vda-macro-dax/issues/new/choose)**. There's also a button at the bottom of the app.

## Licencja / License

[MIT](LICENSE): możesz swobodnie używać, zmieniać i udostępniać ten kod, także komercyjnie, pod warunkiem zachowania informacji o licencji. / Free to use, modify and share, including commercially, as long as the license notice is kept.
