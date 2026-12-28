{
/* ============ narzędzia ============ */
const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
};

/* ============ teksty PL / EN ============ */
const STR = {
pl: {

  ck_h:'Sprawdź i dopisz', nav_check:'Sprawdź i dopisz',
  ck_intro:'Masz błąd na ekranie? Wrzuć zrzut ekranu, a Claude sam odczyta komunikat i prostymi słowami powie, co zrobić. Możesz też wkleić kod DAX, VBA, SQL, PySpark, KQL, ABAP, M albo formułę do sprawdzenia, dopisania lub zamiany na inny format.',
  ck_act:'Co zrobić?', ck_lang:'Język kodu', ck_target:'Zamień na', ck_code:'Twój kod', ck_note:'Wskazówki dla Claude (opcjonalnie)',
  ph_ck_code:'Wklej tutaj kod…', ph_ck_note:'Np. dopisz miarę r/r %, dodaj obsługę błędów, użyj tabeli Kalendarz', ck_go:'Wykonaj',
  ck_detect:'Rozpoznaj automatycznie', ck_same:'Ten sam język: tylko uporządkuj i sformatuj',
  ck_big:'Pokaż, co widzisz.<br>Resztę <span>zrobię.</span>', ck_p:'Wrzuć zrzut ekranu z błędem albo wklej kod. Wyjaśnię błąd prostymi słowami, sprawdzę i poprawię kod, dopiszę kolejne wiersze albo zamienię kod na inny język lub format. Wynik możesz wstawić z powrotem do edytora i kontynuować.',
  ck_issues:'Znalezione problemy', ck_noerr:'Nie znaleziono błędów.', ck_line:'wiersz', ck_insert:'Wstaw do edytora', ck_inserted:'Wstawiono do edytora. Możesz wykonać kolejny krok.',
  ck_need:'Najpierw wklej kod.', ck_working:'Analizuję kod…', sev_error:'Błąd', sev_warning:'Ostrzeżenie', sev_tip:'Wskazówka',
  to_check:'Otwórz w „Sprawdź i dopisz”',
  mode:'Tryb', mode_fast:'Szybszy model: zwykle wystarcza', mode_exact:'Najmocniejszy model: wolniej, dla trudnych zadań', live:'Na żywo', received:'Odebrano', chars:'znaków',
  st_connect:'Łączę z Claude…', st_stream:'Claude pisze…', st_retry:'Ponawiam odczyt odpowiedzi…', st_done:'Gotowe w',
  fb_q:'Coś nie działa albo masz pomysł?', fb_btn:'Zgłoś opinię lub błąd', fb_all:'Zobacz zgłoszenia',
  g_img_h:'Zdjęcie lub zrzut ekranu (opcjonalnie)', g_img_drop:'Wrzuć zdjęcie tego, co chcesz uzyskać: raport, tabelę, wykres, szkic z kartki albo dane. Ctrl+V, przeciągnij albo kliknij',
  g_img_tip:'Opisz wyżej, co chcesz z tym zrobić, np. „zrób taki raport z moich danych” albo „policz to, co zaznaczyłem na czerwono”. Na telefonie możesz od razu zrobić zdjęcie aparatem.',
  img_ok_gen:'Zdjęcie dodane. Opisz, co chcesz uzyskać, i kliknij „Napisz kod”.', st_looking:'Oglądam zdjęcie i piszę kod…', img_req:'(ze zdjęcia)',
  img_h:'Zrzut ekranu (opcjonalnie)', img_drop:'Wklej zrzut ekranu (Ctrl+V), przeciągnij go tutaj albo kliknij, żeby wybrać plik',
  img_tip:'Jak zrobić zrzut: Windows – Win+Shift+S i zaznacz fragment, potem tutaj Ctrl+V. Mac – Cmd+Ctrl+Shift+4, potem Cmd+V. Na telefonie zrób zrzut i wybierz go z galerii.',
  img_alt:'Zrzut ekranu', img_rm:'Usuń zrzut', img_max:'Można dodać najwyżej 3 zrzuty.', img_ok:'Zrzut dodany. Kliknij „Wykonaj”.',
  img_unsup:'Ten widok nie obsługuje obrazów. Otwórz stronę na claude.ai w przeglądarce lub w aplikacji na komputerze.',
  ck_need_err:'Wklej zrzut ekranu z błędem albo opisz problem we wskazówkach.', ck_looking:'Analizuję zrzut ekranu…',
  h_why:'Co się stało', h_fix:'Jak to naprawić', to_err:'Mam błąd: wrzuć zrzut ekranu',
  title:'Generator kodu', nav_gen:'Generator', nav_sql:'SQL i SAP', nav_fab:'Azure i Fabric', nav_tpl:'Moje szablony',
  h_prog:'Program', h_lang:'Język', h_dialect:'Dialekt SQL / wersja', h_req:'Co chcesz zrobić?',
  ph_req:'Np. Miara, która liczy sprzedaż narastająco od początku roku i porównuje z tym samym okresem rok temu',
  mic:'Dyktuj', mic_stop:'Zatrzymaj dyktowanie',
  h_ctx:'Twoje tabele i kolumny (opcjonalnie)', ph_ctx:'Sprzedaz[Data], Sprzedaz[Kwota], Klienci[Region]\nlub: arkusz Dane, kolumny A:F, nagłówki w wierszu 1',
  tpl_pick:'Wybierz szablon', tpl_none:'Bez szablonu', tpl_save:'Zapisz jako szablon',
  btn_gen:'Napisz kod', btn_cancel:'Anuluj', btn_clear:'Wyczyść', h_ex:'Przykłady', h_hist:'Historia',
  hist_note:'Historia zapisuje się tylko w tej przeglądarce.', hist_del:'Usuń z historii',
  empty_big:'Powiedz,<br>co ma <span>robić.</span>',
  empty_p1:'Opisz, czego potrzebujesz. Wybierz program albo zostaw „Automatycznie”, a dobiorę język: <b>DAX</b> dla Power BI, <b>VBA</b> lub formułę dla Excela, <b>SQL</b> lub <b>ABAP</b> dla SAP i baz danych, <b>T-SQL</b> dla Azure SQL i Fabric Warehouse, <b>PySpark</b> dla notebooków Fabric, <b>KQL</b> dla Real-Time Intelligence, <b>Power Query (M)</b> do importu danych.',
  empty_p2:'Podaj nazwy swoich tabel i kolumn albo wybierz zapisany szablon, a kod będzie gotowy do wklejenia.',
  h_what:'Co robi ten kod', h_where:'Gdzie go wkleić', h_warn:'Uwaga', h_refine:'Popraw albo rozbuduj',
  ph_refine:'Np. dodaj filtr tylko dla regionu Północ', btn_refine:'Popraw',
  copy:'Kopiuj', copied:'Skopiowano', selected:'Zaznaczono, naciśnij Ctrl+C', done:'Gotowe',
  st_writing:'Piszę kod…', st_need:'Najpierw opisz, czego potrzebujesz.', st_err:'Nie udało się wygenerować kodu. Spróbuj ponownie lub doprecyzuj opis.',
  st_rate:'Za dużo zapytań naraz. Odczekaj chwilę i spróbuj ponownie.', st_grant:'Brak zgody na użycie Claude na tej stronie.',
  st_open:'Do generowania potrzebny jest claude.ai albo własny klucz API. Wpisz klucz w polu „Własny klucz API” wyżej.',
  st_badkey:'Klucz API jest nieprawidłowy albo wygasł. Sprawdź go i wpisz ponownie.', st_credit:'Na koncie API brakuje środków. Doładuj je w konsoli Anthropic.', st_busy:'Serwery Claude są teraz przeciążone. Spróbuj za chwilę.', st_net:'Brak połączenia z serwerem Claude. Sprawdź internet i spróbuj ponownie.', st_refusal:'Claude odmówił odpowiedzi na to zapytanie. Zmień opis i spróbuj ponownie.',
  ap_title:'Własny klucz API (generowanie poza claude.ai)', ap_label:'Klucz API Anthropic', ap_save:'Zapisz klucz', ap_del:'Usuń klucz', ap_rem:'Zapamiętaj w tej przeglądarce', ap_on:'Klucz ustawiony', ap_off:'Brak klucza: generowanie wyłączone', ap_bad:'To nie wygląda na klucz API Anthropic (zaczyna się od sk-ant-).', ap_saved:'Klucz zapisany. Możesz generować kod.', ap_deleted:'Klucz usunięty z tej przeglądarki.',
  ap_info:'Klucz utworzysz w konsoli Anthropic (Settings → API keys). Zapytania idą prosto z Twojej przeglądarki do Anthropic i są płatne z Twojego konta API, model Claude Opus 5.6. Klucz zostaje tylko w tej przeglądarce. Bez „Zapamiętaj” znika po zamknięciu karty. Nie używaj tej opcji na cudzym lub wspólnym komputerze i ustaw limit wydatków w konsoli.', ap_link:'Otwórz konsolę Anthropic', st_cancel:'Anulowano.',
  basic:'Podstawy', adv:'Rozszerzony', all:'Wszystkie', ph_search:'Szukaj w przykładach',
  adapt:'Dopasuj do moich danych', explain:'Wyjaśnij krok po kroku', none:'Brak wyników.',
  lib_dax:'DAX', lib_sql:'SQL i SAP', lib_vba:'VBA', lib_fabric:'Azure SQL i Fabric',
  ld_fabric_basic:'Azure SQL Database (użytkownicy Entra ID, strefa czasowa, zapora, obciążenie) oraz Microsoft Fabric: Warehouse w T-SQL, notebooki PySpark w Lakehouse, Spark SQL i KQL.',
  ld_fabric_adv:'Tabele czasowe, JSON, RLS, maskowanie danych, Query Store, upsert i ładowanie przyrostowe w Warehouse, podróż w czasie, MERGE w Delta, kalendarz, partycje i notebooki z potoku.',
  ld_dax_basic:'Najczęstsze wzorce miar w Power BI. Skopiuj kod albo kliknij „Dopasuj do moich danych”, a generator przepisze go na Twoje tabele.',
  ld_dax_adv:'Przejście kontekstu, poprawne sumy, TREATAS, ABC, segmentacja, średnie kroczące, stany magazynowe, grupy obliczeń i RLS.',
  ld_sql_basic:'SELECT, JOIN, grupowanie, funkcje okna i pierwsze zapytania do tabel SAP. Sprawdź nazwy tabel i mandant w swoim systemie.',
  ld_sql_adv:'Pivot, rekurencja, wiekowanie należności, ABC, MERGE, widoki, procedury, wydajność oraz SAP FI, MM, S/4HANA (ACDOCA) i raport ABAP z ALV.',
  ld_vba_basic:'Pierwsze makra w Excelu: zmienne, zakresy, ostatni wiersz, pętle, własne funkcje, arkusze, PDF, obsługa błędów i zdarzenia.',
  ld_vba_adv:'Tablice i słowniki dla szybkości, praca z plikami i folderami, tabele przestawne, Power Query, Outlook, SQL z VBA i skrypty SAP GUI.',
  code_note:'',
  tpl_h:'Moje szablony', tpl_intro:'Zapisz raz swój model danych: program, język, tabele, kolumny i zasady. Potem wybierasz szablon w generatorze i nie musisz tego wpisywać od nowa.',
  tpl_name:'Nazwa szablonu', ph_tname:'Np. Raport sprzedaży Power BI', tpl_ctx:'Tabele i kolumny', tpl_rules:'Zasady i konwencje (opcjonalnie)',
  ph_tctx:'Sprzedaz: Data, KlientID, ProduktID, Kwota, Ilosc\nKlienci: KlientID, Nazwa, Region\nKalendarz: Date (tabela dat, relacja z Sprzedaz[Data])',
  ph_trules:'Np. mandant 100, firma 1000; miary z prefiksem m_; kwoty w PLN',
  tpl_btn_save:'Zapisz szablon', tpl_btn_upd:'Zapisz zmiany', tpl_btn_new:'Nowy',
  tpl_use:'Użyj', tpl_edit:'Edytuj', tpl_del:'Usuń', tpl_sure:'Na pewno?', tpl_empty:'Nie masz jeszcze szablonów. Wypełnij formularz powyżej.',
  tpl_saved:n=>`Zapisano „${n}”.`, tpl_fail:'Nie udało się zapisać szablonu. Spróbuj ponownie.', tpl_delfail:'Nie udało się usunąć szablonu.',
  tpl_acct:'Szablony są prywatne i zapisują się na Twoim koncie, więc widzisz je na każdym urządzeniu.',
  tpl_local:'Szablony zapisują się tylko w tej przeglądarce.', tpl_slow:'Wczytywanie szablonów trwa dłużej niż zwykle…', tpl_loadfail:'Nie udało się wczytać szablonów.',
  adapt_req:(t,lang,code,hasCtx)=>`Dopasuj ten wzorzec ${lang} („${t}”) do moich danych.${hasCtx?'':' Nie podałem tabel ani kolumn: zostaw czytelne nazwy przykładowe i w warnings wypisz, co mam podmienić.'}\n\n${code}`,
  explain_req:(t,lang,code)=>`Wyjaśnij krok po kroku, jak działa ten kod ${lang} („${t}”). Zwróć ten sam kod z dokładnymi komentarzami przy każdej ważnej linii, w explanation opisz zasadę działania, a w warnings podaj typowe błędy początkujących.\n\n${code}`
},
en: {

  ck_h:'Check & continue', nav_check:'Check & continue',
  ck_intro:'Got an error on screen? Add a screenshot and Claude reads the message and tells you in plain words what to do. You can also paste DAX, VBA, SQL, PySpark, KQL, ABAP, M code or a formula to check, continue or convert it.',
  ck_act:'What to do?', ck_lang:'Code language', ck_target:'Convert to', ck_code:'Your code', ck_note:'Hints for Claude (optional)',
  ph_ck_code:'Paste your code here…', ph_ck_note:'E.g. add a YoY % measure, add error handling, use the Calendar table', ck_go:'Run',
  ck_detect:'Detect automatically', ck_same:'Same language: just tidy and format',
  ck_big:'Show me what you see.<br>I will do <span>the rest.</span>', ck_p:'Add a screenshot of the error or paste code. I will explain the error in plain words, find and fix errors, write the next lines, or convert the code to another language or format. You can insert the result back into the editor and keep going.',
  ck_issues:'Problems found', ck_noerr:'No errors found.', ck_line:'line', ck_insert:'Insert into editor', ck_inserted:'Inserted into the editor. You can run the next step.',
  ck_need:'Paste some code first.', ck_working:'Analysing the code…', sev_error:'Error', sev_warning:'Warning', sev_tip:'Tip',
  to_check:'Open in “Check & continue”',
  mode:'Mode', mode_fast:'Faster model: usually enough', mode_exact:'Strongest model: slower, for hard tasks', live:'Live', received:'Received', chars:'characters',
  st_connect:'Connecting to Claude…', st_stream:'Claude is writing…', st_retry:'Retrying to read the answer…', st_done:'Done in',
  fb_q:'Something broken or got an idea?', fb_btn:'Send feedback or report a bug', fb_all:'See all reports',
  g_img_h:'Photo or screenshot (optional)', g_img_drop:'Add a photo of what you want: a report, table, chart, paper sketch or data. Ctrl+V, drag it here or click',
  g_img_tip:'Describe above what to do with it, e.g. “build this report from my data” or “calculate what I marked in red”. On a phone you can take a photo with the camera right away.',
  img_ok_gen:'Photo added. Describe what you want and click “Write code”.', st_looking:'Looking at the photo and writing code…', img_req:'(from photo)',
  img_h:'Screenshot (optional)', img_drop:'Paste a screenshot (Ctrl+V), drag it here or click to choose a file',
  img_tip:'How to take one: Windows – Win+Shift+S and select an area, then Ctrl+V here. Mac – Cmd+Ctrl+Shift+4, then Cmd+V. On a phone, take a screenshot and pick it from the gallery.',
  img_alt:'Screenshot', img_rm:'Remove screenshot', img_max:'You can add at most 3 screenshots.', img_ok:'Screenshot added. Click “Run”.',
  img_unsup:'This view does not support images. Open the page on claude.ai in a browser or the desktop app.',
  ck_need_err:'Paste a screenshot of the error or describe the problem in the hints.', ck_looking:'Analysing the screenshot…',
  h_why:'What happened', h_fix:'How to fix it', to_err:'I got an error: add a screenshot',
  title:'Code generator', nav_gen:'Generator', nav_sql:'SQL & SAP', nav_fab:'Azure & Fabric', nav_tpl:'My templates',
  h_prog:'App', h_lang:'Language', h_dialect:'SQL dialect / version', h_req:'What do you want to do?',
  ph_req:'E.g. A measure for year-to-date sales compared with the same period last year',
  mic:'Dictate', mic_stop:'Stop dictation',
  h_ctx:'Your tables and columns (optional)', ph_ctx:'Sales[Date], Sales[Amount], Customers[Region]\nor: sheet Data, columns A:F, headers in row 1',
  tpl_pick:'Choose a template', tpl_none:'No template', tpl_save:'Save as template',
  btn_gen:'Write code', btn_cancel:'Cancel', btn_clear:'Clear', h_ex:'Examples', h_hist:'History',
  hist_note:'History is stored in this browser only.', hist_del:'Remove from history',
  empty_big:'Tell me<br>what it should <span>do.</span>',
  empty_p1:'Describe what you need. Pick an app or leave it on “Auto” and I will choose the language: <b>DAX</b> for Power BI, <b>VBA</b> or a formula for Excel, <b>SQL</b> or <b>ABAP</b> for SAP and databases, <b>T-SQL</b> for Azure SQL and Fabric Warehouse, <b>PySpark</b> for Fabric notebooks, <b>KQL</b> for Real-Time Intelligence, <b>Power Query (M)</b> for data import.',
  empty_p2:'Give your table and column names or pick a saved template, and the code will be ready to paste.',
  h_what:'What this code does', h_where:'Where to paste it', h_warn:'Note', h_refine:'Revise or extend',
  ph_refine:'E.g. add a filter for the North region only', btn_refine:'Revise',
  copy:'Copy', copied:'Copied', selected:'Selected, press Ctrl+C', done:'Done',
  st_writing:'Writing code…', st_need:'Describe what you need first.', st_err:'Could not generate the code. Try again or describe it more precisely.',
  st_rate:'Too many requests at once. Wait a moment and try again.', st_grant:'Permission to use Claude on this page was not given.',
  st_open:'Generating needs claude.ai or your own API key. Enter the key in “Your own API key” above.',
  st_badkey:'The API key is invalid or has expired. Check it and enter it again.', st_credit:'Your API account is out of credit. Top it up in the Anthropic Console.', st_busy:'Claude servers are overloaded right now. Try again in a moment.', st_net:'Could not reach the Claude server. Check your connection and try again.', st_refusal:'Claude declined to answer this request. Rephrase it and try again.',
  ap_title:'Your own API key (generate outside claude.ai)', ap_label:'Anthropic API key', ap_save:'Save key', ap_del:'Remove key', ap_rem:'Remember in this browser', ap_on:'Key set', ap_off:'No key: generating is off', ap_bad:'This does not look like an Anthropic API key (it starts with sk-ant-).', ap_saved:'Key saved. You can generate code.', ap_deleted:'Key removed from this browser.',
  ap_info:'Create a key in the Anthropic Console (Settings → API keys). Requests go straight from your browser to Anthropic and are billed to your API account, model Claude Opus 5.6. The key stays only in this browser. Without “Remember” it is gone when you close the tab. Don’t use this on a shared computer, and set a spend limit in the Console.', ap_link:'Open the Anthropic Console', st_cancel:'Cancelled.',
  basic:'Basics', adv:'Advanced', all:'All', ph_search:'Search examples',
  adapt:'Adapt to my data', explain:'Explain step by step', none:'No results.',
  lib_dax:'DAX', lib_sql:'SQL & SAP', lib_vba:'VBA', lib_fabric:'Azure SQL & Fabric',
  ld_fabric_basic:'Azure SQL Database (Entra ID users, time zones, firewall, load) and Microsoft Fabric: Warehouse T-SQL, PySpark notebooks in a Lakehouse, Spark SQL and KQL.',
  ld_fabric_adv:'Temporal tables, JSON, RLS, data masking, Query Store, Warehouse upsert and incremental loads, time travel, Delta MERGE, calendar, partitions and pipeline notebooks.',
  ld_dax_basic:'The most common Power BI measure patterns. Copy the code or click “Adapt to my data” and the generator rewrites it for your tables.',
  ld_dax_adv:'Context transition, correct totals, TREATAS, ABC, segmentation, moving averages, stock balances, calculation groups and RLS.',
  ld_sql_basic:'SELECT, JOIN, grouping, window functions and first queries on SAP tables. Check table names and client in your system.',
  ld_sql_adv:'Pivot, recursion, receivables aging, ABC, MERGE, views, procedures, performance, plus SAP FI, MM, S/4HANA (ACDOCA) and an ABAP ALV report.',
  ld_vba_basic:'First Excel macros: variables, ranges, last row, loops, custom functions, sheets, PDF export, error handling and events.',
  ld_vba_adv:'Arrays and dictionaries for speed, files and folders, pivot tables, Power Query, Outlook, SQL from VBA and SAP GUI scripting.',
  code_note:'Table names and code comments in the examples are in Polish. “Adapt to my data” or “Explain step by step” returns an English version.',
  tpl_h:'My templates', tpl_intro:'Save your data model once: app, language, tables, columns and rules. Then pick the template in the generator instead of typing it again.',
  tpl_name:'Template name', ph_tname:'E.g. Power BI sales report', tpl_ctx:'Tables and columns', tpl_rules:'Rules and conventions (optional)',
  ph_tctx:'Sales: Date, CustomerID, ProductID, Amount, Qty\nCustomers: CustomerID, Name, Region\nCalendar: Date (date table, related to Sales[Date])',
  ph_trules:'E.g. client 100, company code 1000; measures prefixed m_; amounts in EUR',
  tpl_btn_save:'Save template', tpl_btn_upd:'Save changes', tpl_btn_new:'New',
  tpl_use:'Use', tpl_edit:'Edit', tpl_del:'Delete', tpl_sure:'Sure?', tpl_empty:'No templates yet. Fill in the form above.',
  tpl_saved:n=>`Saved “${n}”.`, tpl_fail:'Could not save the template. Try again.', tpl_delfail:'Could not delete the template.',
  tpl_acct:'Templates are private and saved to your account, so you see them on every device.',
  tpl_local:'Templates are stored in this browser only.', tpl_slow:'Loading templates is taking longer than usual…', tpl_loadfail:'Could not load templates.',
  adapt_req:(t,lang,code,hasCtx)=>`Adapt this ${lang} pattern ("${t}") to my data. Translate Polish names and comments into English.${hasCtx?'':' I have not given tables or columns: use clear example names and list in warnings what I should replace.'}\n\n${code}`,
  explain_req:(t,lang,code)=>`Explain step by step how this ${lang} code ("${t}") works. Return the same code with English names and detailed comments on every important line, describe the idea in explanation, and list common beginner mistakes in warnings.\n\n${code}`
}};
let L = LS.get('kodgen.lang', 'pl'); if (!STR[L]) L = 'pl';
const t = k => STR[L][k] ?? STR.pl[k] ?? k;

/* ============ słowniki opcji (id stałe, etykiety PL/EN) ============ */
const PROGS = [
  {id:'auto', pl:'Automatycznie', en:'Auto'}, {id:'excel', pl:'Excel', en:'Excel'}, {id:'pbi', pl:'Power BI', en:'Power BI'},
  {id:'sap', pl:'SAP', en:'SAP'}, {id:'azure', pl:'Azure SQL', en:'Azure SQL'}, {id:'fabric', pl:'Microsoft Fabric', en:'Microsoft Fabric'},
  {id:'db', pl:'Baza danych', en:'Database'}];
const LANGS = [
  {id:'auto', pl:'Automatycznie', en:'Auto'}, {id:'DAX', pl:'DAX', en:'DAX'}, {id:'VBA', pl:'VBA', en:'VBA'}, {id:'SQL', pl:'SQL', en:'SQL'},
  {id:'M', pl:'Power Query (M)', en:'Power Query (M)'}, {id:'XLF', pl:'Formuła Excel', en:'Excel formula'}, {id:'ABAP', pl:'ABAP', en:'ABAP'},
  {id:'PYSPARK', pl:'PySpark', en:'PySpark'}, {id:'KQL', pl:'KQL', en:'KQL'}];
const DIALECTS = [
  {id:'', pl:'Automatycznie', en:'Auto'},
  {id:'tsql', pl:'Microsoft SQL Server (T-SQL)', en:'Microsoft SQL Server (T-SQL)'},
  {id:'azuresql', pl:'Azure SQL Database', en:'Azure SQL Database'},
  {id:'azuremi', pl:'Azure SQL Managed Instance', en:'Azure SQL Managed Instance'},
  {id:'fabricwh', pl:'Fabric Warehouse / punkt końcowy SQL', en:'Fabric Warehouse / SQL analytics endpoint'},
  {id:'sparksql', pl:'Spark SQL (Fabric Lakehouse)', en:'Spark SQL (Fabric Lakehouse)'},
  {id:'hana', pl:'SAP HANA SQL', en:'SAP HANA SQL'},
  {id:'abap', pl:'SAP ABAP Open SQL', en:'SAP ABAP Open SQL'},
  {id:'b1', pl:'SAP Business One (SQL Server)', en:'SAP Business One (SQL Server)'},
  {id:'oracle', pl:'Oracle', en:'Oracle'}, {id:'pg', pl:'PostgreSQL', en:'PostgreSQL'}, {id:'mysql', pl:'MySQL / MariaDB', en:'MySQL / MariaDB'},
  {id:'xl365', pl:'Excel 365 (funkcje dynamiczne)', en:'Excel 365 (dynamic arrays)'},
  {id:'xl2016', pl:'Excel 2016/2019 (bez funkcji dynamicznych)', en:'Excel 2016/2019 (no dynamic arrays)'}];
/* przyjmuje też stare etykiety zapisane przez poprzednią wersję */
const norm = (list, v, def) => { const x = list.find(o => o.id === v || o.pl === v || o.en === v); return x ? x.id : def; };
const lbl = (list, id, lang = L) => (list.find(o => o.id === id) || list[0])[lang];

const EX = [
  ['DAX','pbi','Sprzedaż narastająco od początku roku (YTD) i % zmiany rok do roku','Year-to-date sales and % change year over year'],
  ['DAX','pbi','Ranking top 10 klientów według obrotu, z uwzględnieniem filtrów','Top 10 customers ranking by revenue, respecting filters'],
  ['VBA','excel','Makro: każdy region z arkusza Dane do osobnego pliku w tym samym folderze','Macro: each region from sheet Data into a separate file in the same folder'],
  ['VBA','excel','Makro, które usuwa puste wiersze i duplikaty w zaznaczonym zakresie','Macro that removes empty rows and duplicates in the selected range'],
  ['SQL','sap','Otwarte pozycje faktur klientów starsze niż 30 dni, pogrupowane po kliencie','Open customer invoice items older than 30 days, grouped by customer'],
  ['SQL','db','Sprzedaż miesięczna per produkt z sumą bieżącą w ramach roku','Monthly sales per product with a running total within the year'],
  ['M','excel','Scal wszystkie pliki CSV z folderu w jedną tabelę z nazwą pliku','Combine all CSV files from a folder into one table with the file name'],
  ['XLF','excel','Znajdź cenę z cennika po kodzie i dacie obowiązywania','Look up a price from a price list by code and effective date'],
  ['PYSPARK','fabric','Notebook Fabric: scal pliki CSV z Files/import w tabelę Delta i dodaj kolumnę z nazwą pliku','Fabric notebook: merge CSV files from Files/import into a Delta table with a file name column'],
  ['SQL','azure','Azure SQL: widok z miesięczną sprzedażą per region i użytkownik Entra ID z dostępem tylko do tego widoku','Azure SQL: a monthly sales by region view and an Entra ID user who can read only that view']
];

/* ============ stan ============ */
let st = {tpl:'', prog:'auto', lang:'auto', msgs:[], res:null};
let sample = null, busy = false, ctrl = null, tick = null;
const HKEY = 'kodgen.hist.v1';
const histLoad = () => { const h = LS.get(HKEY, []); return Array.isArray(h) ? h : []; };
const histSave = h => { let x = h.slice(0, 25); while (!LS.set(HKEY, x) && x.length) x = x.slice(0, -5); };

/* ============ podświetlanie składni ============ */
const KW = {
 DAX:'VAR RETURN CALCULATE CALCULATETABLE FILTER ALL ALLEXCEPT ALLSELECTED REMOVEFILTERS KEEPFILTERS VALUES DISTINCT SUMX AVERAGEX COUNTROWS MAXX MINX RANKX TOPN SELECTEDVALUE DIVIDE IF SWITCH TRUE FALSE AND OR NOT BLANK ISBLANK SUM AVERAGE MIN MAX COUNT DISTINCTCOUNT RELATED RELATEDTABLE USERELATIONSHIP DATESYTD TOTALYTD TOTALMTD SAMEPERIODLASTYEAR DATEADD DATESBETWEEN DATESINPERIOD PARALLELPERIOD SUMMARIZE SUMMARIZECOLUMNS ADDCOLUMNS SELECTCOLUMNS GENERATESERIES EVALUATE DEFINE MEASURE ORDER BY ASC DESC IN HASONEVALUE ISINSCOPE FORMAT YEAR MONTH DAY TODAY DATE EOMONTH CALENDAR LOOKUPVALUE TREATAS CROSSFILTER EXCEPT INTERSECT UNION DATATABLE LASTNONBLANK FIRSTNONBLANK SELECTEDMEASURE USERPRINCIPALNAME PATH PATHITEM PATHLENGTH CONCATENATEX QUARTER WEEKDAY STRING DOUBLE INTEGER DENSE',
 VBA:'Sub End Function Dim As Set Let If Then Else ElseIf For Each Next To Step Do Loop While Wend Until With Select Case Exit Private Public Const Option Explicit Integer Long Double String Boolean Variant Object Range Worksheet Workbook Nothing True False And Or Not Is New Call On Error GoTo Resume ByVal ByRef Optional Me ReDim Open Close Input Line Mod Application ActiveSheet ActiveWorkbook ThisWorkbook Debug Print MsgBox Collection ListObject ListRow PivotCache PivotTable Date',
 SQL:'SELECT FROM WHERE AND OR NOT IN IS NULL JOIN LEFT RIGHT INNER OUTER FULL CROSS ON GROUP BY ORDER HAVING AS DISTINCT TOP LIMIT OFFSET FETCH FIRST ONLY UNION ALL INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE VIEW PROCEDURE ALTER DROP INDEX INCLUDE WITH RECURSIVE CASE WHEN THEN ELSE END OVER PARTITION ROWS BETWEEN UNBOUNDED PRECEDING CURRENT ROW SUM COUNT AVG MIN MAX CAST CONVERT COALESCE ISNULL IFNULL NVL DATEADD DATEDIFF GETDATE CURRENT_DATE EXISTS LIKE ASC DESC ROW_NUMBER RANK DENSE_RANK NTILE PERCENT_RANK LAG LEAD DECLARE BEGIN TRANSACTION COMMIT ROLLBACK MERGE USING MATCHED TARGET OPTION EXEC NOCOUNT DAYS_BETWEEN ADD_DAYS TO_DATE TO_VARCHAR YEAR MONTH ROUND',
 M:'let in each if then else try otherwise type meta true false null and or not',
 ABAP:'DATA TYPES TYPE SELECT FROM WHERE INTO TABLE TABLES UP TO ROWS ENDSELECT LOOP AT ENDLOOP IF ELSE ELSEIF ENDIF READ WITH KEY APPEND CLEAR FIELD-SYMBOLS ASSIGNING INNER JOIN LEFT OUTER ON AND OR NOT GROUP BY ORDER HAVING DESCENDING ASCENDING REPORT PARAMETERS SELECT-OPTIONS START-OF-SELECTION WRITE METHOD ENDMETHOD CLASS DEFINITION IMPLEMENTATION ENDCLASS REF VALUE NEW SINGLE FOR ALL ENTRIES IN IS INITIAL FIELDS AS SUM COUNT DISTINCT BETWEEN TRY CATCH ENDTRY MESSAGE IMPORTING EXPORTING CHANGING OBLIGATORY',
 PY:'from import as def return if elif else for in not and or is True False None lambda with class try except finally raise pass while break continue yield global print display spark',
 KQL:'where summarize by project extend join kind on order sort asc desc top take count sum avg min max dcount bin ago now between datetime let render timechart union distinct inner leftouter',
 XL:''
};
const LOWER = k => k === 'VBA' || k === 'M' || k === 'PY' || k === 'KQL';
const KWS = {}; for (const k in KW) KWS[k] = new Set(KW[k].split(' ').filter(Boolean).map(w => LOWER(k) ? w.toLowerCase() : w.toUpperCase()));
function langId(label) {
  const direct = norm(LANGS, String(label || '').trim(), '');
  if (direct && direct !== 'auto') return direct;
  const k = kind(label), u = String(label || '').toUpperCase();
  if (k === 'PY') return 'PYSPARK';
  if (k === 'XL') return u.includes('FORMU') ? 'XLF' : 'auto';
  return k;
}
function kind(l) {
  const u = String(l || '').toUpperCase();
  if (u.includes('DAX')) return 'DAX'; if (u.includes('VBA')) return 'VBA'; if (u.includes('ABAP')) return 'ABAP';
  if (u.includes('KQL') || u.includes('KUSTO')) return 'KQL'; if (u.includes('PYSPARK') || u.includes('PYTHON')) return 'PY';
  if (u === 'M' || u.includes('(M)') || u.includes('POWER QUERY')) return 'M';
  if (u.includes('SQL')) return 'SQL'; return 'XL';
}
function hl(code, lang) {
  code = String(code ?? '');
  const k = kind(lang), set = KWS[k], low = LOWER(k);
  const com = k === 'VBA' ? "'[^\\n]*" : k === 'ABAP' ? '"[^\\n]*|^\\*[^\\n]*' : k === 'SQL' ? '--[^\\n]*|/\\*[\\s\\S]*?\\*/' : k === 'PY' ? '#[^\\n]*' : k === 'KQL' ? '//[^\\n]*' : '//[^\\n]*|--[^\\n]*|/\\*[\\s\\S]*?\\*/';
  const str = k === 'ABAP' ? "'[^'\\n]*'|`[^`\\n]*`" : k === 'SQL' ? "'(?:[^']|'')*'" : k === 'PY' ? '"""[\\s\\S]*?"""|"(?:[^"\\\\\\n]|\\\\.)*"|\'(?:[^\'\\\\\\n]|\\\\.)*\'' : k === 'KQL' ? '"(?:[^"\\\\\\n]|\\\\.)*"|\'(?:[^\'\\\\\\n]|\\\\.)*\'' : '"(?:[^"\\n]|"")*"';
  const id = k === 'ABAP' ? '[A-Za-z_][\\w]*(?:-[A-Za-z_][\\w]*)*' : '[A-Za-z_][\\w]*';
  const re = new RegExp(`(${com})|(${str})|(\\b\\d+(?:\\.\\d+)?\\b)|(${id})(?=\\s*\\()|(${id})`, 'gm');
  let out = '', last = 0, m;
  while ((m = re.exec(code))) {
    if (m[0] === '') { re.lastIndex++; continue; }
    out += esc(code.slice(last, m.index)); last = re.lastIndex;
    const w = m[0];
    if (m[1]) out += `<span class="c">${esc(w)}</span>`;
    else if (m[2]) out += `<span class="s">${esc(w)}</span>`;
    else if (m[3]) out += `<span class="n">${esc(w)}</span>`;
    else if (set.has(low ? w.toLowerCase() : w.toUpperCase())) out += `<span class="k">${esc(w)}</span>`;
    else if (m[4]) out += `<span class="f">${esc(w)}</span>`;
    else out += esc(w);
  }
  return out + esc(code.slice(last));
}
async function copyText(btn, text) {
  try { await navigator.clipboard.writeText(text); btn.textContent = t('copied'); }
  catch {
    const code = btn.closest('.codebox')?.querySelector('code');
    if (code) { const r = document.createRange(); r.selectNodeContents(code); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    btn.textContent = t('selected');
  }
  setTimeout(() => { btn.textContent = t('copy'); }, 1800);
}

/* ============ generator: przyciski ============ */
function seg(id, list, key) {
  $(id).innerHTML = list.map(o => `<button type="button" aria-pressed="${st[key] === o.id}" data-v="${esc(o.id)}">${esc(o[L])}</button>`).join('');
}
function segs() { seg('prog', PROGS, 'prog'); seg('lang', LANGS, 'lang'); }
$('prog').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st.prog = b.dataset.v; segs(); });
$('lang').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st.lang = b.dataset.v; segs(); });
function dialectOpts(sel) { const v = sel.value; sel.innerHTML = DIALECTS.map(o => `<option value="${esc(o.id)}">${esc(o[L])}</option>`).join(''); sel.value = v || ''; if (sel.value !== (v || '')) sel.value = ''; }
function renderEx() {
  $('ex').innerHTML = EX.map((x, i) => `<button type="button" data-i="${i}"><b>${esc(lbl(LANGS, x[0]))}</b>${esc(L === 'pl' ? x[2] : x[3])}</button>`).join('');
}
$('ex').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const x = EX[+b.dataset.i];
  st.lang = x[0]; st.prog = x[1]; $('req').value = L === 'pl' ? x[2] : x[3]; segs(); $('req').focus();
});

/* ============ generator: wynik ============ */
function empty() {
  $('out').innerHTML = `<div class="empty"><div class="big">${t('empty_big')}</div><p>${t('empty_p1')}</p><p>${t('empty_p2')}</p></div>`;
}
function blocksOf(r) {
  const b = Array.isArray(r?.blocks) ? r.blocks.filter(x => x && typeof x.code === 'string' && x.code.trim()) : [];
  if (!b.length && typeof r?.code === 'string' && r.code.trim()) b.push({label: r.language, code: r.code});
  return b;
}
const arr = v => Array.isArray(v) ? v.filter(x => x != null && String(x).trim()).map(String) : (v ? [String(v)] : []);
function render(r) {
  const blocks = blocksOf(r), steps = arr(r.steps), warns = arr(r.warnings);
  $('out').innerHTML = `
   <div>${r.language ? `<span class="tag">${esc(r.language)}</span>` : ''}${r.program ? `<span class="tag alt">${esc(r.program)}</span>` : ''}</div>
   <h3 id="title"></h3>
   ${blocks.map((b, i) => `<div class="codebox" style="margin-bottom:14px"><div class="bar"><span>${esc(b.label || r.language || '')}</span><button type="button" class="ghost" data-copy="${i}">${esc(t('copy'))}</button></div><pre><code>${hl(b.code, kind(b.label) !== 'XL' ? b.label : r.language)}</code></pre></div>`).join('')}
   ${r.explanation ? `<h2>${esc(t('h_what'))}</h2><p id="expl"></p>` : ''}
   ${steps.length ? `<h2>${esc(t('h_where'))}</h2><ol class="steps">${steps.map(s => `<li><span>${esc(s)}</span></li>`).join('')}</ol>` : ''}
   ${warns.length ? `<h2>${esc(t('h_warn'))}</h2>${warns.map(w => `<div class="warn">${esc(w)}</div>`).join('')}` : ''}
   <div class="refine"><h2 id="flab">${esc(t('h_refine'))}</h2>
     <div class="row"><input id="fup" aria-labelledby="flab" placeholder="${esc(t('ph_refine'))}"><button type="button" class="btn" id="fgo">${esc(t('btn_refine'))}</button></div>
     ${blocks.length ? `<p class="row"><button type="button" class="btn" id="toerr">${esc(t('to_err'))}</button><button type="button" class="ghost" id="tock">${esc(t('to_check'))}</button></p>` : ''}</div>`;
  $('title').textContent = r.title || t('done');
  if ($('expl')) $('expl').textContent = String(r.explanation);
  $('out').querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => copyText(b, blocks[+b.dataset.copy].code)));
  $('fgo').addEventListener('click', refine);
  const toCk = act => {
    $('ck_code').value = blocks.map(b => b.code).join('\n\n');
    $('ck_lang').value = langId(r.language);
    ck.act = act; ckOpts(); go('sprawdz');
    (act === 'explain' ? $('drop') : $('ck_code')).focus();
  };
  $('tock')?.addEventListener('click', () => toCk('check'));
  $('toerr')?.addEventListener('click', () => toCk('explain'));
  $('fup').addEventListener('keydown', e => { if (e.key === 'Enter') refine(); });
  if (busy) $('fgo').disabled = true;
}

/* ============ Claude ============ */
function rules() {
  const out = L === 'pl' ? 'Polish' : 'English';
  return `You are an expert in Excel (VBA, formulas, Power Query M), Power BI (DAX, M), SAP (SAP HANA SQL, ABAP Open SQL, SAP Business One; standard SAP tables such as BKPF, BSEG, BSID, BSAD, ACDOCA, VBAK, VBAP, LIKP, VBRK, MARA, MAKT, MARD, KNA1, LFA1, EKKO, EKPO, EKET, OINV, INV1, OCRD), Azure SQL (Database and Managed Instance), Microsoft Fabric (Warehouse and SQL analytics endpoint in T-SQL, Lakehouse with PySpark, Spark SQL and Delta tables, notebooks with notebookutils, Data Factory pipelines, Dataflows Gen2 in M, Eventhouse/KQL databases, Direct Lake semantic models in DAX) and SQL databases.
Task: write working, ready-to-paste code from the user's description.
Rules:
- If the app or language is "Auto", choose the best fit: Power BI → DAX (measures, columns, tables) or M for transformations; Excel → VBA for automation, an Excel formula for cell calculations, M for import; SAP → SQL (HANA) for queries, ABAP for a program or report inside SAP; Azure SQL → T-SQL; Microsoft Fabric → T-SQL for Warehouse or the SQL analytics endpoint, PySpark (or Spark SQL) for Lakehouse notebooks, DAX for semantic models, M for Dataflows Gen2, KQL for Eventhouse/Real-Time; database → SQL.
- Use the user's table and column names. If none are given, use clear example names and say so in warnings.
- Write ALL code comments and the title, explanation, steps and warnings in ${out}.${L === 'en' ? ' If the user\'s code or names are in Polish, translate example names and comments to English unless they are the user\'s real table or column names.' : ''}
- Excel formulas: English function names with comma separators${L === 'pl' ? '; if the formula is short, also give the Polish-locale version (Polish function names, semicolons) in warnings' : ''}.
- VBA: Option Explicit, error handling, turn off ScreenUpdating around loops, find the last row instead of fixed ranges.
- DAX: VAR/RETURN, DIVIDE instead of /, readable formatting; include the measure name (Name = ...).
- SQL: use the requested dialect; if unknown, use standard SQL and note what to change for other databases. SAP tables: filter on the client (MANDT) and note that the schema name varies.
- Azure SQL Database: it runs in UTC (use AT TIME ZONE for local time); no USE statement, no cross-database queries, no SQL Agent (suggest Elastic Jobs, Azure Automation or Data Factory); users from Microsoft Entra ID via CREATE USER ... FROM EXTERNAL PROVIDER.
- Fabric Warehouse T-SQL: use varchar not nvarchar, datetime2 precision at most 6, no IDENTITY unless the user asks, PRIMARY KEY/UNIQUE/FOREIGN KEY only as NONCLUSTERED ... NOT ENFORCED, no triggers; prefer CTAS and COPY INTO for loads; three-part names (item.schema.table) to query other items in the same workspace. The Lakehouse SQL analytics endpoint is read-only.
- Fabric notebooks (PySpark): use spark.read.table / saveAsTable with Delta, relative paths like "Files/..." for the attached Lakehouse, display() for previews, notebookutils (not mssparkutils) for utilities.
- If several pieces are needed (e.g. a calculated column and a measure), put them in separate blocks.
- If the request is unclear, make reasonable assumptions and list them in warnings. Do not ask questions.
Reply ONLY with a JSON object:
{"program":"Excel|Power BI|SAP|Database","language":"DAX|VBA|SQL|Power Query (M)|Excel formula|ABAP","title":"short title","blocks":[{"label":"e.g. DAX measure","code":"the code"}],"explanation":"1-3 short sentences","steps":["at most 5 short steps: where to paste and how to run"],"warnings":["at most 3, only important assumptions or what to adjust"]}
Put code only in blocks, never repeat it elsewhere. Keep the prose short.`;
}
const curTpl = () => T.find(x => x.id === st.tpl);
function firstMsg(nImg = 0) {
  const ctx = $('ctx').value.trim(), d = $('dialect').value, tp = curTpl();
  const img = nImg ? `\nThe user attached ${nImg} image(s) (a photo or screenshot) showing what they want: it may be a target report or table layout, a chart, a hand-drawn sketch, sample data, an existing sheet or model, or an error. Read every detail carefully: take table and column names, sheet names, values, layout, formatting and calculations from the image, and write code that produces exactly the result shown. Say briefly in explanation what you saw in the image, and put in warnings anything you had to guess because it was unreadable or not shown.\n` : '';
  return `${rules()}

App: ${lbl(PROGS, st.prog, 'en')}
Language: ${lbl(LANGS, st.lang, 'en')}
Dialect / version: ${d ? lbl(DIALECTS, d, 'en') : 'auto'}
User's tables and columns: ${ctx || '(not given)'}
User's rules and conventions: ${tp?.rules?.trim() || '(none)'}

${img}
User's request:
${$('req').value.trim() || '(only the image: produce what it shows)'}`;
}
function status(msg, err, el = 'status') { $(el).textContent = msg; $(el).className = err ? 'err' : ''; }
function setBusy(on, el = 'status') {
  busy = on; $('gen').disabled = on; $('ck_go').disabled = on;
  $('cancel').hidden = !(on && el === 'status'); $('ck_cancel').hidden = !(on && el === 'ck_status');
  const f = $('fgo'); if (f) f.disabled = on;
}
function parseLoose(text) {
  const s = String(text || ''), a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('no json');
  return JSON.parse(s.slice(a, b + 1));
}
/* tryb: szybki (model domyślny) albo dokładny (najmocniejszy, wolniejszy) */
let MODE = LS.get('kodgen.mode', 'fast'); if (MODE !== 'fast' && MODE !== 'exact') MODE = 'fast';
const MODES = [{id: 'fast', pl: 'Szybki', en: 'Fast'}, {id: 'exact', pl: 'Dokładny', en: 'Thorough'}];
function renderModes() {
  for (const id of ['mode', 'ck_mode']) $(id).innerHTML = `<span class="mlab">${esc(t('mode'))}</span>` +
    MODES.map(o => `<button type="button" aria-pressed="${MODE === o.id}" data-m="${o.id}" title="${esc(t('mode_' + o.id))}">${esc(o[L])}</button>`).join('');
}
for (const id of ['mode', 'ck_mode']) $(id).addEventListener('click', e => {
  const b = e.target.closest('[data-m]'); if (!b) return; MODE = b.dataset.m; LS.set('kodgen.mode', MODE); renderModes();
});

/* podgląd na żywo: wyciąga kod z niedokończonej odpowiedzi JSON */
function partialCode(text) {
  const i = text.lastIndexOf('"code"'); if (i < 0) return null;
  const m = /^"code"\s*:\s*"/.exec(text.slice(i)); if (!m) return null;
  const rest = text.slice(i + m[0].length); let out = '';
  for (let k = 0; k < rest.length; k++) {
    const c = rest[k];
    if (c === '"') break;
    if (c !== '\\') { out += c; continue; }
    const n = rest[k + 1]; if (n === undefined) break;
    if (n === 'u') { const hx = rest.slice(k + 2, k + 6); if (hx.length < 4) break; out += String.fromCharCode(parseInt(hx, 16) || 32); k += 5; continue; }
    out += n === 'n' ? '\n' : n === 't' ? '\t' : n === 'r' ? '' : n; k++;
  }
  return out;
}
function showLive(outEl, text) {
  let box = $(outEl).querySelector('.live');
  if (!box) {
    $(outEl).innerHTML = `<div class="live"><p class="note" id="${outEl}_lv"></p><div class="codebox"><div class="bar"><span>${esc(t('live'))}</span></div><pre><code></code></pre></div></div>`;
    box = $(outEl).querySelector('.live');
  }
  const code = partialCode(text);
  box.querySelector('.note').textContent = `${t('received')}: ${text.length.toLocaleString(L)} ${t('chars')}`;
  box.querySelector('.codebox').hidden = code == null;
  if (code != null) { const c = box.querySelector('code'); c.textContent = code; const pre = c.parentElement; pre.scrollTop = pre.scrollHeight; }
}

async function ask(msgs, el = 'status', wmsg = 'st_writing', extra = {}) {
  if (busy) return null;
  const outEl = el === 'status' ? 'out' : 'ck_out';
  const restore = () => { if (el === 'status') { st.res ? render(st.res) : empty(); } else { ck.res ? renderCk(ck.res) : ckEmpty(); } };
  setBusy(true, el); ctrl = new AbortController();
  const sig = ctrl.signal, t0 = Date.now(), secs = () => Math.round((Date.now() - t0) / 1000);
  let phase = wmsg;
  status(t(sample ? wmsg : 'st_connect'), false, el);
  tick = setInterval(() => status(`${t(phase)} ${secs()} s`, false, el), 1000);
  let live = false;
  try {
    if (!sample) {                                    // Claude jeszcze się łączy: czekamy, zamiast zgłaszać błąd
      phase = 'st_connect';
      sample = await Promise.race([samplePromise, new Promise(r => setTimeout(() => r(null), 20000))]);
      if (!sample) { status(t('st_open'), true, el); if (onClaude === false) { $('apibox').open = true; $('ap_key').focus(); } return null; }
    }
    phase = wmsg;
    const opts = {signal: sig, modelTier: MODE === 'exact' ? 'complex' : 'default'};
    if (extra.images?.length) {
      const lim = await sample.limits?.().catch(() => null);
      if (!lim?.images) { status(t('img_unsup'), true, el); return null; }
      opts.images = extra.images;
    }
    let raf = 0, last = '';
    const res = await sample(msgs, {...opts, onText: ({text}) => {
      if (!text || !text.includes('{')) return;          // jeszcze „myśli”
      last = text; phase = 'st_stream';
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (busy && !sig.aborted) { live = true; showLive(outEl, last); } });
    }});
    let r;
    try { r = parseLoose(res?.text); }
    catch {                                            // rzadko: odpowiedź nie była czystym JSON-em
      if (sig.aborted) throw new Error('aborted');
      phase = 'st_retry'; r = await sample.json(msgs, opts);
    }
    if (typeof r === 'string') r = parseLoose(r);
    if (!r || typeof r !== 'object' || (!blocksOf(r).length && !(extra.codeOptional && (r.explanation || arr(r.steps).length)))) throw new Error('empty');
    status(`${t('st_done')} ${secs()} s`, false, el);
    return r;
  } catch (e) {
    if (live) restore();
    if (sig.aborted) status(t('st_cancel'), false, el);
    else {
      const m = {rate_limited: 'st_rate', not_granted: 'st_grant', bad_key: 'st_badkey', no_credit: 'st_credit', overloaded: 'st_busy', network: 'st_net', refusal: 'st_refusal'}[e?.code];
      status(m ? t(m) : t('st_err'), true, el);
      if (e?.code === 'bad_key') { $('apibox').open = true; $('ap_key').focus(); }
    }
    return null;
  } finally { clearInterval(tick); setBusy(false, el); }
}
$('cancel').addEventListener('click', () => ctrl?.abort());
$('ck_cancel').addEventListener('click', () => ctrl?.abort());
async function generate() {
  const imgs = GP.blobs();
  if (!$('req').value.trim() && !imgs.length) { status(t('st_need'), true); $('req').focus(); return; }
  const msgs = [{role: 'user', content: firstMsg(imgs.length)}];
  const r = await ask(msgs, 'status', imgs.length ? 'st_looking' : 'st_writing', {images: imgs});
  if (!r) return;
  st.imgs = imgs;
  st.msgs = [...msgs, {role: 'assistant', content: JSON.stringify(r)}]; st.res = r; render(r);
  const h = histLoad();
  h.unshift({t: Date.now(), req: $('req').value.trim() || t('img_req'), prog: st.prog, lang: st.lang, ctx: $('ctx').value, dialect: $('dialect').value, tpl: st.tpl, res: r, msgs: st.msgs});
  histSave(h); hist();
  if (innerWidth < 900) $('out').scrollIntoView({behavior: 'smooth'});
}
async function refine() {
  const v = $('fup')?.value.trim(); if (!v || !st.msgs.length) return;
  const msgs = [...st.msgs, {role: 'user', content: `Revise the previous code: ${v}\nReply again ONLY with the complete JSON object in the same format, with the full revised code. Write in ${L === 'pl' ? 'Polish' : 'English'}.`}];
  const r = await ask(msgs, 'status', 'st_writing', {images: st.imgs || []}); if (!r) return;
  st.msgs = [...msgs, {role: 'assistant', content: JSON.stringify(r)}]; st.res = r; render(r);
  const h = histLoad(); if (h[0]) { h[0].res = r; h[0].msgs = st.msgs; histSave(h); hist(); }
}
$('gen').addEventListener('click', generate);
$('req').addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) generate(); });
$('clear').addEventListener('click', () => {
  $('req').value = ''; $('ctx').value = ''; $('dialect').value = ''; st.tpl = ''; st.msgs = []; st.res = null; st.imgs = []; GP.clear();
  renderTplPick(); empty(); status('');
});

/* ============ historia ============ */
function hist() {
  const h = histLoad();
  $('hist').innerHTML = h.map((x, i) => `<li><button type="button" class="h" data-i="${i}"><span class="tag">${esc(x.res?.language || lbl(LANGS, norm(LANGS, x.lang, 'auto')))}</span>${esc(x.res?.title || x.req)}</button><button type="button" class="del" data-d="${i}" aria-label="${esc(t('hist_del'))}">×</button></li>`).join('');
  $('hnote').style.display = h.length ? '' : 'none';
}
$('hist').addEventListener('click', e => {
  const d = e.target.closest('[data-d]'), b = e.target.closest('[data-i]'), h = histLoad();
  if (d) { h.splice(+d.dataset.d, 1); histSave(h); hist(); return; }
  if (!b) return; const x = h[+b.dataset.i]; if (!x || !x.res) return;
  st.prog = norm(PROGS, x.prog, 'auto'); st.lang = norm(LANGS, x.lang, 'auto'); st.tpl = x.tpl || '';
  $('req').value = x.req || ''; $('ctx').value = x.ctx || ''; $('dialect').value = norm(DIALECTS, x.dialect, '');
  st.msgs = Array.isArray(x.msgs) ? x.msgs : []; st.res = x.res; st.imgs = []; GP.clear();
  segs(); renderTplPick(); render(x.res);
  if (innerWidth < 900) $('out').scrollIntoView({behavior: 'smooth'});
});

/* ============ biblioteki ============ */
const LIB = window.LIB || {};
const LIBDEF = {dax: {lang: 'DAX', prog: 'pbi'}, sql: {lang: 'SQL', prog: 'db'}, vba: {lang: 'VBA', prog: 'excel'}, fabric: {lang: 'SQL', prog: 'fabric'}};
let cur = {lib: 'dax', lvl: 'basic'}; const grp = {};
const itemLang = (lib, x) => x.l || LIBDEF[lib].lang;
function renderLib() {
  const {lib, lvl} = cur, data = LIB[lib]?.[lvl] || [], key = lib + lvl, li = L === 'pl' ? 0 : 1;
  $('lt').textContent = t('lib_' + lib) + ' · ' + t(lvl);
  $('ld').textContent = t(`ld_${lib}_${lvl}`);
  $('lnote').textContent = t('code_note'); $('lnote').hidden = !t('code_note');
  $('lvl').innerHTML = ['basic', 'adv'].map(v => `<button type="button" data-lv="${v}" aria-pressed="${v === lvl}">${esc(t(v))}<span class="cnt">${(LIB[lib]?.[v] || []).length}</span></button>`).join('');
  const groups = [...new Set(data.map(x => x.g[li]))];
  if (!groups.includes(grp[key])) grp[key] = '';
  $('lg').innerHTML = [['', t('all')], ...groups.map(g => [g, g])].map(([v, n]) => `<button type="button" data-g="${esc(v)}" aria-pressed="${(grp[key] || '') === v}">${esc(n)}</button>`).join('');
  const q = $('lq').value.trim().toLowerCase();
  const rows = data.map((x, i) => ({x, i})).filter(({x}) => (!grp[key] || x.g[li] === grp[key]) &&
    (!q || [x.g[0], x.g[1], x.t[0], x.t[1], x.d[0], x.d[1], x.c].join(' ').toLowerCase().includes(q)));
  $('lc').innerHTML = rows.length ? rows.map(({x, i}) => `<article class="card"><span class="g">${esc(x.g[li])}</span><h3>${esc(x.t[li])}</h3><p>${esc(x.d[li])}</p>
    <div class="codebox"><div class="bar"><span>${esc(lbl(LANGS, itemLang(lib, x)))}</span><button type="button" class="ghost" data-lc="${i}">${esc(t('copy'))}</button></div><pre><code>${hl(x.c, itemLang(lib, x))}</code></pre></div>
    <div class="acts"><button type="button" class="ghost" data-la="${i}">${esc(t('adapt'))}</button><button type="button" class="ghost" data-le="${i}">${esc(t('explain'))}</button></div></article>`).join('')
    : `<p class="note">${esc(t('none'))}</p>`;
}
function libUse(i, mode) {
  const {lib, lvl} = cur, x = LIB[lib]?.[lvl]?.[i]; if (!x) return;
  const lang = itemLang(lib, x), li = L === 'pl' ? 0 : 1;
  st.lang = lang;
  if (!st.tpl) {
    st.prog = x.p || (lib === 'sql' && (x.g[0].includes('SAP') || lang === 'ABAP') ? 'sap' : LIBDEF[lib].prog);
    if (x.dl || lang === 'ABAP') $('dialect').value = x.dl || 'abap';
  }
  $('req').value = mode === 'e' ? STR[L].explain_req(x.t[li], lang, x.c) : STR[L].adapt_req(x.t[li], lang, x.c, !!$('ctx').value.trim());
  segs(); go('generator'); $('req').focus();
}
$('lvl').addEventListener('click', e => { const b = e.target.closest('[data-lv]'); if (b) go(cur.lib + (b.dataset.lv === 'adv' ? '-pro' : '')); });
$('lg').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; grp[cur.lib + cur.lvl] = b.dataset.g; renderLib(); });
$('lq').addEventListener('input', renderLib);
$('lc').addEventListener('click', e => {
  const c = e.target.closest('[data-lc]'), a = e.target.closest('[data-la]'), x = e.target.closest('[data-le]');
  if (c) copyText(c, LIB[cur.lib][cur.lvl][+c.dataset.lc].c);
  if (a) libUse(+a.dataset.la, 'a');
  if (x) libUse(+x.dataset.le, 'e');
});

/* ============ widoki (adres #) ============ */
const ROUTES = ['generator', 'dax', 'dax-pro', 'sql', 'sql-pro', 'vba', 'vba-pro', 'fabric', 'fabric-pro', 'sprawdz', 'szablony'];
function route() {
  const h = location.hash.slice(1), r = ROUTES.includes(h) ? h : 'generator';
  const base = r.replace('-pro', ''), isLib = ['dax', 'sql', 'vba', 'fabric'].includes(base);
  document.querySelectorAll('[data-view]').forEach(el => { el.hidden = el.dataset.view !== (isLib ? 'lib' : r); });
  apiShow();
  document.querySelectorAll('[data-nav]').forEach(a => a.dataset.nav === base ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (isLib) {
    const nc = {lib: base, lvl: r.endsWith('-pro') ? 'adv' : 'basic'};
    if (nc.lib !== cur.lib || nc.lvl !== cur.lvl) $('lq').value = '';
    cur = nc; renderLib();
  }
}
function go(r) { if (location.hash !== '#' + r) location.hash = r; else route(); scrollTo(0, 0); }
addEventListener('hashchange', () => { route(); scrollTo(0, 0); });

/* ============ moje szablony ============ */
let T = [], tdb = null, tpath = '', editId = '';
const TKEY = 'kodgen.tpl.v1';
const tLocal = () => { const v = LS.get(TKEY, []); return Array.isArray(v) ? v : []; };
const fixTpl = x => ({...x, prog: norm(PROGS, x.prog, 'auto'), lang: norm(LANGS, x.lang, 'auto'), dialect: norm(DIALECTS, x.dialect, '')});
const sortT = a => a.map(fixTpl).sort((p, q) => String(p.name || '').localeCompare(String(q.name || ''), L));
function renderTplPick() {
  $('tpick').innerHTML = `<option value="">${esc(t('tpl_none'))}</option>` + T.map(x => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('');
  $('tpick').value = T.some(x => x.id === st.tpl) ? st.tpl : '';
}
function renderT() {
  renderTplPick();
  $('tlist').innerHTML = T.length ? T.map(x => `<li><div><h3>${esc(x.name)}</h3><div><span class="tag">${esc(lbl(LANGS, x.lang))}</span><span class="tag alt">${esc(lbl(PROGS, x.prog))}</span>${x.dialect ? `<span class="note">${esc(lbl(DIALECTS, x.dialect))}</span>` : ''}</div><pre>${esc(x.ctx || '')}</pre></div>
    <div class="acts"><button type="button" class="btn" data-tu="${esc(x.id)}">${esc(t('tpl_use'))}</button><button type="button" class="ghost" data-te="${esc(x.id)}">${esc(t('tpl_edit'))}</button><button type="button" class="ghost" data-td="${esc(x.id)}">${esc(t('tpl_del'))}</button></div></li>`).join('')
    : `<li class="empty-t">${esc(t('tpl_empty'))}</li>`;
}
function tplOpts() {
  for (const [id, list] of [['t_prog', PROGS], ['t_lang', LANGS]]) { const s = $(id), v = s.value; s.innerHTML = list.map(o => `<option value="${esc(o.id)}">${esc(o[L])}</option>`).join(''); s.value = v || 'auto'; }
  dialectOpts($('t_dialect'));
}
function applyTpl(id) {
  const x = T.find(o => o.id === id); st.tpl = x ? id : '';
  if (x) { st.prog = x.prog; st.lang = x.lang; $('dialect').value = x.dialect || ''; $('ctx').value = x.ctx || ''; }
  segs(); renderTplPick();
}
$('tpick').addEventListener('change', e => applyTpl(e.target.value));
function resetForm() { editId = ''; $('tf').reset(); $('t_prog').value = 'auto'; $('t_lang').value = 'auto'; $('t_dialect').value = ''; $('t_save').textContent = t('tpl_btn_save'); }
$('tsave').addEventListener('click', () => {
  resetForm(); $('t_prog').value = st.prog; $('t_lang').value = st.lang; $('t_dialect').value = $('dialect').value; $('t_ctx').value = $('ctx').value;
  go('szablony'); $('t_name').focus();
});
$('t_new').addEventListener('click', resetForm);
$('tf').addEventListener('submit', async e => {
  e.preventDefault(); const name = $('t_name').value.trim(); if (!name) { $('t_name').focus(); return; }
  const id = editId || ('t' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
  const rec = {name, prog: $('t_prog').value, lang: $('t_lang').value, dialect: $('t_dialect').value, ctx: $('t_ctx').value, rules: $('t_rules').value, updated: Date.now()};
  $('t_save').disabled = true;
  const saveLocal = () => { const all = tLocal().filter(x => x.id !== id); all.push({...rec, id}); if (!LS.set(TKEY, all)) throw new Error('ls'); T = sortT(all); renderT(); };
  try {
    let note = '';
    if (tdb) {
      try { await tdb.doc(tpath + '/' + id).set(rec); }
      catch { tLocalMode(); saveLocal(); note = ' ' + t('tpl_local'); }   // np. osoba spoza organizacji: baza nie przyjmuje zapisu
    } else saveLocal();
    $('t_store').textContent = STR[L].tpl_saved(name) + note; resetForm();
  } catch { $('t_store').textContent = t('tpl_fail'); }
  finally { $('t_save').disabled = false; }
});
$('tlist').addEventListener('click', async e => {
  const u = e.target.closest('[data-tu]'), ed = e.target.closest('[data-te]'), d = e.target.closest('[data-td]');
  if (u) { applyTpl(u.dataset.tu); go('generator'); $('req').focus(); }
  if (ed) {
    const x = T.find(o => o.id === ed.dataset.te); if (!x) return;
    editId = x.id; $('t_name').value = x.name || ''; $('t_prog').value = x.prog; $('t_lang').value = x.lang; $('t_dialect').value = x.dialect || '';
    $('t_ctx').value = x.ctx || ''; $('t_rules').value = x.rules || ''; $('t_save').textContent = t('tpl_btn_upd'); scrollTo(0, 0); $('t_name').focus();
  }
  if (d) {
    if (d.dataset.sure !== '1') { d.dataset.sure = '1'; d.textContent = t('tpl_sure'); setTimeout(() => { if (d.isConnected) { d.dataset.sure = ''; d.textContent = t('tpl_del'); } }, 3000); return; }
    const id = d.dataset.td;
    try {
      if (tdb) await tdb.doc(tpath + '/' + id).delete();
      else { const all = tLocal().filter(x => x.id !== id); LS.set(TKEY, all); T = sortT(all); renderT(); }
      if (st.tpl === id) { st.tpl = ''; renderTplPick(); }
      if (editId === id) resetForm();
    } catch { $('t_store').textContent = t('tpl_delfail'); }
  }
});
let tStoreKey = '', tUnsub = null;
function tLocalMode() { try { tUnsub?.(); } catch {} tUnsub = null; tdb = null; T = sortT(tLocal()); renderT(); tStore('tpl_local'); }
function tStore(k) { tStoreKey = k; $('t_store').textContent = k ? t(k) : ''; }


/* ============ sprawdź i dopisz ============ */
const ACTS = [{id:'explain', pl:'Wyjaśnij błąd', en:'Explain an error'}, {id:'check', pl:'Sprawdź i popraw', en:'Check and fix'}, {id:'continue', pl:'Dopisz dalej', en:'Continue the code'}, {id:'convert', pl:'Zamień format', en:'Convert format'}];
let ck = {act: 'check', res: null};
function ckOpts() {
  $('ck_act').innerHTML = ACTS.map(o => `<button type="button" aria-pressed="${ck.act === o.id}" data-v="${o.id}">${esc(o[L])}</button>`).join('');
  const lv = $('ck_lang').value || 'auto', tv = $('ck_target').value || 'same';
  $('ck_lang').innerHTML = LANGS.map(o => `<option value="${esc(o.id)}">${esc(o.id === 'auto' ? t('ck_detect') : o[L])}</option>`).join('');
  $('ck_lang').value = lv;
  $('ck_target').innerHTML = `<option value="same">${esc(t('ck_same'))}</option>` + LANGS.filter(o => o.id !== 'auto').map(o => `<option value="${esc(o.id)}">${esc(o[L])}</option>`).join('');
  $('ck_target').value = tv;
  $('ck_tw').hidden = ck.act !== 'convert';
}
$('ck_act').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; ck.act = b.dataset.v; ckOpts(); });
function ckMsg() {
  const lang = $('ck_lang').value, tgt = $('ck_target').value, out = L === 'pl' ? 'Polish' : 'English';
  const hasImg = IMGS.length > 0, hasCode = !!$('ck_code').value.trim();
  const task = ck.act === 'explain'
    ? `EXPLAIN THE PROBLEM to a non-technical user who cannot name what they see. ${hasImg ? 'Look carefully at the attached screenshot(s): identify the program and the window, and quote the exact error message or the wrong result that is visible.' : 'The user describes the problem in the hints.'}${hasCode ? ' The code they ran is below; find the line that causes it.' : ''} Explain in plain everyday words what it means and the most likely cause (no jargon, or explain any term you must use). Then give numbered steps to fix it, with exact menu names, buttons and what to click. If fixing needs code, return the complete corrected code in blocks; otherwise leave blocks empty. Put each concrete problem in issues (the line number only if it refers to the user's code). If the screenshot is unreadable or does not show an error, say what you can see and what screenshot would help.`
    : ck.act === 'check'
    ? 'CHECK the code: find syntax errors, logic bugs, wrong references, performance problems and bad practices. Return the complete corrected code, keeping the user\'s names and structure and changing only what is needed, and list every problem in issues. If the code is correct, return it unchanged; issues may then contain only tips.'
    : ck.act === 'continue'
    ? `CONTINUE the code: keep every existing line exactly as it is and append the next lines that logically follow (the next measures, the next steps of the macro, query or script, missing parts such as error handling, or what the user's hints ask for). Start the added part with a comment containing "${L === 'pl' ? 'NOWE' : 'NEW'}". Return the complete code (existing part plus the new part). Use issues only for real problems in the existing part.`
    : tgt === 'same'
    ? 'REFORMAT the code in the same language without changing what it does: consistent indentation and line breaks, keyword casing and naming conventions typical for the language, short helpful comments. Use issues to list notable changes as tips.'
    : `CONVERT the code to ${lbl(LANGS, tgt, 'en')} so that it gives the same result. If something has no direct equivalent, use the closest approach and explain it in warnings. Use issues for problems found in the original code.`;
  return `You are an expert in DAX, VBA, SQL (T-SQL, Azure SQL, Fabric Warehouse, Spark SQL, SAP HANA, Oracle, PostgreSQL, MySQL), ABAP, Power Query M, Excel formulas, PySpark and KQL.
${task}
Language of the user's code: ${lang === 'auto' ? 'detect it' : lbl(LANGS, lang, 'en')}.
Write the title, explanation, steps, issue texts, warnings and any new code comments in ${out}.${hasImg && ck.act !== 'explain' ? ' The user attached screenshot(s): use what they show (error messages, data, column names) as context.' : ''}
User's hints: ${$('ck_note').value.trim() || '(none)'}
Reply ONLY with a JSON object:
{"language":"language of the returned code","title":"short title","issues":[{"line":"line number in the user's code, or null","severity":"error|warning|tip","text":"what is wrong and how it was fixed"}],"blocks":[{"label":"e.g. Corrected code","code":"the complete code"}],"explanation":"1-3 short sentences","steps":["numbered fix steps, at most 7; may be empty"],"warnings":["at most 3, only important"]}
Put code only in blocks. Keep issue texts and prose short.

User's code:
<<<
${hasCode ? $('ck_code').value : '(no code given)'}
>>>`;
}
function ckEmpty() {
  $('ck_out').innerHTML = `<div class="empty"><div class="big">${t('ck_big')}</div><p>${esc(t('ck_p'))}</p></div>`;
}
function renderCk(r) {
  const blocks = blocksOf(r), warns = arr(r.warnings), steps = arr(r.steps);
  const iss = Array.isArray(r.issues) ? r.issues.filter(x => x && x.text) : [];
  const sevs = {error: 'sev_error', warning: 'sev_warning', tip: 'sev_tip'};
  $('ck_out').innerHTML = `
    <div>${r.language ? `<span class="tag">${esc(r.language)}</span>` : ''}<span class="tag alt">${esc(lbl(ACTS, ck.done || ck.act))}</span></div>
    <h3 id="ck_title"></h3>
    ${(ck.done || ck.act) === 'explain' && !iss.length ? '' : (ck.done || ck.act) === 'check' ? (iss.some(x => x.severity !== 'tip')
       ? `<h2>${esc(t('ck_issues'))} (${iss.length})</h2>` : `<div class="ok">${esc(t('ck_noerr'))}</div>`) : (iss.length ? `<h2>${esc(t('ck_issues'))} (${iss.length})</h2>` : '')}
    ${iss.length ? `<ul class="iss">${iss.map(x => { const sv = sevs[x.severity] ? x.severity : 'tip'; const ln = parseInt(x.line, 10);
       return `<li><span class="sev ${sv}">${esc(t(sevs[sv]))}</span><span>${ln > 0 ? `<span class="ln">${esc(t('ck_line'))} ${ln}</span>` : ''}${esc(x.text)}</span></li>`; }).join('')}</ul>` : ''}
    ${blocks.map((b, i) => `<div class="codebox" style="margin-bottom:14px"><div class="bar"><span>${esc(b.label || r.language || '')}</span><span class="btns"><button type="button" class="ghost" data-ins="${i}">${esc(t('ck_insert'))}</button><button type="button" class="ghost" data-ccopy="${i}">${esc(t('copy'))}</button></span></div><pre><code>${hl(b.code, kind(b.label) !== 'XL' ? b.label : r.language)}</code></pre></div>`).join('')}
    ${r.explanation ? `<h2>${esc(t((ck.done || ck.act) === 'explain' ? 'h_why' : 'h_what'))}</h2><p id="ck_expl"></p>` : ''}
    ${steps.length ? `<h2>${esc(t('h_fix'))}</h2><ol class="steps">${steps.map(x => `<li><span>${esc(x)}</span></li>`).join('')}</ol>` : ''}
    ${warns.length ? `<h2>${esc(t('h_warn'))}</h2>${warns.map(w => `<div class="warn">${esc(w)}</div>`).join('')}` : ''}`;
  $('ck_title').textContent = r.title || t('done');
  if ($('ck_expl')) $('ck_expl').textContent = String(r.explanation);
  $('ck_out').querySelectorAll('[data-ccopy]').forEach(b => b.addEventListener('click', () => copyText(b, blocks[+b.dataset.ccopy].code)));
  $('ck_out').querySelectorAll('[data-ins]').forEach(b => b.addEventListener('click', () => {
    $('ck_code').value = blocks[+b.dataset.ins].code;
    const id = langId(r.language); $('ck_lang').value = id;
    status(t('ck_inserted'), false, 'ck_status'); $('ck_code').focus(); $('ck_code').scrollIntoView({block: 'center', behavior: 'smooth'});
  }));
}
$('ck_go').addEventListener('click', async () => {
  const act = ck.act, hasCode = !!$('ck_code').value.trim();
  if (act === 'explain' && !hasCode && !IMGS.length && !$('ck_note').value.trim()) { status(t('ck_need_err'), true, 'ck_status'); $('drop').focus(); return; }
  if (act !== 'explain' && !hasCode) { status(t('ck_need'), true, 'ck_status'); $('ck_code').focus(); return; }
  const r = await ask([{role: 'user', content: ckMsg()}], 'ck_status', IMGS.length ? 'ck_looking' : 'ck_working',
                      {images: IMGS.map(x => x.blob), codeOptional: act === 'explain'});
  if (!r) return;
  ck.res = r; ck.done = act; renderCk(r);
  if (innerWidth < 900) $('ck_out').scrollIntoView({behavior: 'smooth'});
});
$('ck_code').addEventListener('keydown', e => {
  if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault(); const el = e.target, a = el.selectionStart, b = el.selectionEnd;
    el.setRangeText('    ', a, b, 'end');
  }
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) $('ck_go').click();
});
$('ck_clear').addEventListener('click', () => { $('ck_code').value = ''; $('ck_note').value = ''; clearImgs(); ck.res = null; ck.done = ''; ckEmpty(); status('', false, 'ck_status'); });


/* ============ zrzuty ekranu ============ */
const MAXIMG = 3;
async function shrink(file) {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    if (k === 1 && /^image\/(png|jpeg|webp|gif)$/.test(file.type) && file.size < 3e6) { bmp.close?.(); return file; }
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); bmp.close?.();
    return await new Promise(r => c.toBlob(b => r(b || file), 'image/png'));
  } catch { return /^image\/(png|jpeg|webp|gif)$/.test(file.type) ? file : null; }
}
/* jeden komponent „wrzuć obraz” dla generatora i dla „Sprawdź i dopisz” */
function picker(drop, file, thumbs, statusEl, onAdd) {
  const list = [];                                  // {blob, url}
  const render = () => {
    $(thumbs).innerHTML = list.map((x, i) => `<figure><img src="${esc(x.url)}" alt="${esc(t('img_alt'))} ${i + 1}"><button type="button" data-rm="${i}" aria-label="${esc(t('img_rm'))}">×</button></figure>`).join('');
    $(drop).classList.toggle('has', list.length > 0);
  };
  const add = async files => {
    const fs = [...files].filter(f => f && f.type?.startsWith('image/'));
    if (!fs.length) return;
    let full = false;
    for (const f of fs) {
      if (list.length >= MAXIMG) { full = true; break; }
      const b = await shrink(f); if (!b) continue;
      list.push({blob: b, url: URL.createObjectURL(b)});
    }
    render(); onAdd?.();
    if (full) status(t('img_max'), true, statusEl); else if (list.length) status(t(statusEl === 'status' ? 'img_ok_gen' : 'img_ok'), false, statusEl);
  };
  const clear = () => { list.splice(0).forEach(x => URL.revokeObjectURL(x.url)); render(); };
  $(thumbs).addEventListener('click', e => {
    const b = e.target.closest('[data-rm]'); if (!b) return;
    const [x] = list.splice(+b.dataset.rm, 1); if (x) URL.revokeObjectURL(x.url); render();
  });
  $(drop).addEventListener('click', () => $(file).click());
  $(drop).addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $(file).click(); } });
  $(file).addEventListener('change', e => { add(e.target.files); e.target.value = ''; });
  for (const ev of ['dragenter', 'dragover']) $(drop).addEventListener(ev, e => { e.preventDefault(); $(drop).classList.add('over'); });
  for (const ev of ['dragleave', 'drop']) $(drop).addEventListener(ev, () => $(drop).classList.remove('over'));
  $(drop).addEventListener('drop', e => { e.preventDefault(); add(e.dataTransfer?.files || []); });
  return {list, add, clear, render, blobs: () => list.map(x => x.blob)};
}
const CKP = picker('drop', 'ck_file', 'thumbs', 'ck_status', () => { if (!$('ck_code').value.trim() && ck.act !== 'explain') { ck.act = 'explain'; ckOpts(); } });
const GP = picker('g_drop', 'g_file', 'g_thumbs', 'status');
const IMGS = CKP.list;
const clearImgs = CKP.clear, renderImgs = () => { CKP.render(); GP.render(); };
document.addEventListener('paste', e => {
  const files = [...(e.clipboardData?.files || [])].filter(f => f.type.startsWith('image/'));
  if (!files.length) return;
  e.preventDefault();
  const h = location.hash.replace('#', '') || 'generator';
  if (h === 'generator') { GP.add(files); return; }
  if (h !== 'sprawdz') { ck.act = 'explain'; ckOpts(); go('sprawdz'); }
  CKP.add(files);
});
/* ============ język interfejsu ============ */
function applyLang() {
  document.documentElement.lang = L;
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
  document.querySelectorAll('[data-tp]').forEach(el => { el.placeholder = t(el.dataset.tp); });
  document.querySelectorAll('[data-ta]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.ta)); });
  document.querySelectorAll('#langsw button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === L));
  $('t_save').textContent = t(editId ? 'tpl_btn_upd' : 'tpl_btn_save');
  segs(); dialectOpts($('dialect')); tplOpts(); renderEx(); hist(); renderT(); ckOpts(); renderModes(); renderImgs(); apiRender();
  if (ck.res) renderCk(ck.res); else ckEmpty();
  if (tStoreKey) tStore(tStoreKey);
  if (st.res) render(st.res); else empty();
  route();
  if (!busy) { if ($('status').textContent) status(''); if ($('ck_status').textContent) status('', false, 'ck_status'); }
}
$('langsw').addEventListener('click', e => {
  const b = e.target.closest('[data-l]'); if (!b || b.dataset.l === L) return;
  L = b.dataset.l; LS.set('kodgen.lang', L); applyLang();
});

/* ============ start ============ */
applyLang();

/* zachowanie stanu przy przeładowaniu nowej wersji */
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({tpl: st.tpl, prog: st.prog, lang: st.lang, msgs: st.msgs, res: st.res, req: $('req').value, ctx: $('ctx').value, dialect: $('dialect').value,
  ck: {act: ck.act, done: ck.done, res: ck.res, code: $('ck_code').value, note: $('ck_note').value, lang: $('ck_lang').value, target: $('ck_target').value}}));
const start = d => {
  if (!d) return;
  st.prog = norm(PROGS, d.prog, 'auto'); st.lang = norm(LANGS, d.lang, 'auto'); st.tpl = d.tpl || '';
  $('req').value = d.req || ''; $('ctx').value = d.ctx || ''; $('dialect').value = norm(DIALECTS, d.dialect, '');
  st.msgs = Array.isArray(d.msgs) ? d.msgs : []; st.res = d.res && blocksOf(d.res).length ? d.res : null;
  segs(); renderTplPick(); if (st.res) render(st.res);
  const c = d.ck;
  if (c && typeof c === 'object') {
    ck.act = ACTS.some(o => o.id === c.act) ? c.act : 'check'; ck.done = c.done || ''; ck.res = c.res && blocksOf(c.res).length ? c.res : null;
    $('ck_code').value = c.code || ''; $('ck_note').value = c.note || '';
    ckOpts(); $('ck_lang').value = norm(LANGS, c.lang, 'auto'); $('ck_target').value = c.target === 'same' ? 'same' : norm(LANGS, c.target, 'same');
    if (!$('ck_target').value) $('ck_target').value = 'same';
    if (ck.res) renderCk(ck.res);
  }
};
if (hot?.ready) hot.ready(start); else start(hot?.data);

/* Claude */
/* ============ własny klucz API (poza claude.ai, np. GitHub Pages) ============ */
var KEYK = 'kodgen.apikey', API_MODEL = 'claude-opus-5-6';
var onClaude = null;                                  // null = jeszcze nie wiadomo, true = claude.ai, false = zwykła strona
function keyGet() { try { return localStorage.getItem(KEYK) || sessionStorage.getItem(KEYK) || ''; } catch { return ''; } }
function keySet(k, remember) {
  try { localStorage.removeItem(KEYK); sessionStorage.removeItem(KEYK); if (k) (remember ? localStorage : sessionStorage).setItem(KEYK, k); } catch {}
}
var SDK = null;
function loadSdk() {                                  // oficjalna biblioteka Anthropic, wczytywana dopiero przy pierwszym użyciu
  return SDK ||= new Promise((res, rej) => {
    const sc = document.createElement('script'); sc.src = 'anthropic-sdk.js';
    sc.onload = () => window.Anthropic ? res(window.Anthropic) : rej(new Error('sdk'));
    sc.onerror = () => { SDK = null; rej({code: 'network'}); };
    document.head.appendChild(sc);
  });
}
async function blobB64(b) {
  const u = new Uint8Array(await b.arrayBuffer()); let s = '';
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(s);
}
function apiErr(e, sig) {
  if (sig?.aborted) return e;
  const st = e?.status;
  if (st === 401 || st === 403) return {code: 'bad_key'};
  if (st === 429) return {code: 'rate_limited'};
  if (st === 529 || st === 503 || st === 500) return {code: 'overloaded'};
  if (st === 400 && /credit|balance|billing/i.test(e?.message || '')) return {code: 'no_credit'};
  if (!st) return {code: 'network'};
  return {code: 'api', message: e?.message};
}
function makeApiSample(key) {
  const call = async (msgs, o = {}) => {
    const Anthropic = await loadSdk();
    const client = new Anthropic({apiKey: key, dangerouslyAllowBrowser: true});
    const m = msgs.map(x => ({role: x.role, content: x.content}));
    if (o.images?.length) {
      const imgs = await Promise.all(o.images.map(async b => ({type: 'image', source: {type: 'base64', media_type: /^image\/(png|jpeg|gif|webp)$/.test(b.type) ? b.type : 'image/png', data: await blobB64(b)}})));
      m[0] = {role: 'user', content: [...imgs, {type: 'text', text: m[0].content}]};
    }
    let text = '', msg;
    try {
      const stream = client.beta.messages.stream({
        model: API_MODEL, max_tokens: 32000,
        output_config: {effort: o.modelTier === 'complex' ? 'high' : 'low'},
        betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
        messages: m,
      }, {signal: o.signal});
      stream.on('text', d => { text += d; o.onText?.({text, delta: d}); });
      msg = await stream.finalMessage();
    } catch (e) { throw apiErr(e, o.signal); }
    if (msg.stop_reason === 'refusal') throw {code: 'refusal'};
    return {text: msg.content.filter(b => b.type === 'text').map(b => b.text).join(''), truncated: msg.stop_reason === 'max_tokens'};
  };
  call.json = async (msgs, o) => parseLoose((await call(msgs, o)).text);
  call.limits = async () => ({images: true});
  call.api = true;
  return call;
}
function apiShow() {
  const r = (location.hash.slice(1) || 'generator');
  $('apibox').hidden = onClaude !== false || !['generator', 'sprawdz'].includes(r);
}
function apiRender() {
  const k = keyGet();
  $('ap_state').textContent = k ? `${t('ap_on')} (…${k.slice(-4)})` : t('ap_off');
  $('ap_state').className = k ? 'apon' : '';
  $('ap_del').hidden = !k;
  if (!k && onClaude === false) $('apibox').open = true;
}
$('ap_save').addEventListener('click', () => {
  const k = $('ap_key').value.trim();
  if (!/^sk-ant-[A-Za-z0-9_-]{10,}$/.test(k)) { $('ap_msg').textContent = t('ap_bad'); $('ap_msg').className = 'err'; $('ap_key').focus(); return; }
  keySet(k, $('ap_rem').checked); $('ap_key').value = '';
  sample = makeApiSample(k); $('ap_msg').textContent = t('ap_saved'); $('ap_msg').className = '';
  status('', false); status('', false, 'ck_status'); apiRender();
});
$('ap_key').addEventListener('keydown', e => { if (e.key === 'Enter') $('ap_save').click(); });
$('ap_del').addEventListener('click', () => {
  keySet(''); sample = null; $('ap_msg').textContent = t('ap_deleted'); $('ap_msg').className = ''; apiRender();
});

const samplePromise = (async () => {
  let s = null;
  try { s = await window.claude?.use?.('sample'); } catch { s = null; }
  onClaude = !!s;
  if (!s) { const k = keyGet(); if (k) s = makeApiSample(k); }
  return s || null;
})();
samplePromise.then(x => {
  sample = x || null; apiShow(); apiRender();
  if (!sample && !busy && !$('status').textContent) status(t('st_open'), true);
});

/* szablony: konto (db) albo przeglądarka */
(async () => {
  let db = null, user = null;
  try { [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]); } catch {}
  if (!db || !user) { T = sortT(tLocal()); renderT(); tStore('tpl_local'); return; }
  try {
    const uid = await user.id(); if (!uid) throw new Error('no id');
    tdb = db; tpath = 'data/users/' + uid + '/lists/szablony';
    const timer = setTimeout(() => tStore('tpl_slow'), 10000);
    tUnsub = db.collection(tpath).onSnapshot(snap => {
      clearTimeout(timer);
      T = sortT(snap.docs.map(x => ({...x.data(), id: x.id})));
      renderT(); if (tStoreKey === 'tpl_slow') tStore('tpl_acct');
    }, () => { clearTimeout(timer); tLocalMode(); });   // brak dostępu do bazy: szablony w przeglądarce
    tStore('tpl_acct');
  } catch { tdb = null; T = sortT(tLocal()); renderT(); tStore('tpl_local'); }
})();

/* dyktowanie */
(async () => {
  let d = null; try { d = await window.claude?.use?.('dictation'); } catch {}
  if (!d) return;
  const m = $('mic'); m.hidden = false; let on = false, base = '';
  d.onPartial(({text}) => { $('req').value = base + text; });
  d.onFinal(({text}) => { base += text + ' '; $('req').value = base; });
  d.onState(({state}) => { on = state === 'listening'; m.classList.toggle('on', on); m.setAttribute('aria-label', t(on ? 'mic_stop' : 'mic')); });
  m.addEventListener('click', () => {
    if (on) { d.stop().catch(() => {}); return; }
    base = $('req').value ? $('req').value.replace(/\s*$/, ' ') : '';
    d.start().catch(e => { if (e?.code === 'not_granted') m.hidden = true; });
  });
})();
}
