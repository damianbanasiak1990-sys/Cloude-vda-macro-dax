generation Dax,vba, SQL 

A browser app where you describe what you need in plain words and Claude writes **DAX, VBA, SQL, Power Query (M), Excel formulas, ABAP, PySpark or KQL** for Excel, Power BI, SAP, Azure SQL, Microsoft Fabric or a database.

**▶ Full version on claude.ai (with code generation): [https://claude.ai/artifact/4s9jCKJQybaZEos49KS3kv](https://claude.ai/artifact/4s9jCKJQybaZEos49KS3kv)**: requires signing in to claude.ai; code is generated using your own Claude account.

**▶ GitHub Pages version: [https://damianbanasiak1990-sys.github.io/Cloude-vda-macro-dax/](https://damianbanasiak1990-sys.github.io/Cloude-vda-macro-dax/)**: example libraries, templates and history. To generate code and analyse images there, enter your own Anthropic API key (see below).

You can also:
- **Attach a photo of the result you want** in the generator.
- **Add a screenshot of an error** to get a plain-language explanation and a fix.
- **Check, continue or convert existing code.**
- **Browse example libraries** at basic and advanced levels.

**Running it:** code generation works when the app runs as an artifact on claude.ai. Served anywhere else (GitHub Pages, a local file), the example libraries, templates and history work, and code generation works with your own Anthropic API key.

## Your own API key (GitHub Pages)

1. Create an API key in the [Anthropic Console](https://platform.claude.com/) (Settings → API keys), and set a spend limit there.
2. Open the app and expand **“Your own API key”** (above the generator), paste the key and click **Save key**. Tick “Remember in this browser” to keep it after you close the tab.

- Requests go straight from your browser to `api.anthropic.com` (model Claude Opus 5.6) and are billed to your API account.
- The key stays in your browser only. It is never sent to this repository or any other server. Don't use this on a shared computer.
- `anthropic-sdk.js` is a bundled copy of the official [`@anthropic-ai/sdk`](https://github.com/anthropics/anthropic-sdk-typescript) library (Apache 2.0, see `anthropic-sdk.LICENSE`). The page loads it only when you first use a key.

## Opinie i zgłoszenia / Feedback

Coś nie działa, masz pomysł albo chcesz podzielić się opinią? **[Dodaj zgłoszenie](https://github.com/damianbanasiak1990-sys/Cloude-vda-macro-dax/issues/new/choose)** i wybierz: 🐞 Błąd, 💡 Pomysł albo 💬 Opinia. Ten sam przycisk jest na dole strony w aplikacji. Zgłoszenia są publiczne, więc nie wklejaj haseł ani danych firmy.

Found a bug or have an idea? **[Open an issue](https://github.com/damianbanasiak1990-sys/Cloude-vda-macro-dax/issues/new/choose)**. There's also a button at the bottom of the app.

## Licencja / License

[MIT](LICENSE): możesz swobodnie używać, zmieniać i udostępniać ten kod, także komercyjnie, pod warunkiem zachowania informacji o licencji. / Free to use, modify and share, including commercially, as long as the license notice is kept.
