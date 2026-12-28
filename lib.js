/* Biblioteka przykładów. Każdy wpis:
   g = grupa [pl, en], t = tytuł [pl, en], d = opis [pl, en], c = kod, l = język kodu (opcjonalnie, gdy inny niż domyślny) */
window.LIB = {

/* ================= DAX: PODSTAWY ================= */
dax: { basic: [
{g:['Podstawowe miary','Basic measures'],t:['Suma, liczba wierszy, liczba unikalnych','Sum, row count, distinct count'],d:['Trzy najczęstsze miary. Miary piszemy jako Nazwa = wyrażenie, a kolumny jako Tabela[Kolumna].','The three most common measures. Measures are written as Name = expression, columns as Table[Column].'],c:
`Sprzedaż = SUM ( Sprzedaz[Kwota] )

Liczba transakcji = COUNTROWS ( Sprzedaz )

Liczba klientów = DISTINCTCOUNT ( Sprzedaz[KlientID] )`},
{g:['Podstawowe miary','Basic measures'],t:['Bezpieczne dzielenie: DIVIDE','Safe division: DIVIDE'],d:['DIVIDE zwraca pusty wynik (lub wartość domyślną) zamiast błędu przy dzieleniu przez zero. Używaj go zamiast znaku /.','DIVIDE returns blank (or an alternate result) instead of an error on division by zero. Use it instead of /.'],c:
`Średnia wartość transakcji =
DIVIDE ( [Sprzedaż], [Liczba transakcji] )

Marża % =
DIVIDE ( [Sprzedaż] - SUM ( Sprzedaz[Koszt] ), [Sprzedaż], 0 )`},
{g:['Podstawowe miary','Basic measures'],t:['Zmienne: VAR i RETURN','Variables: VAR and RETURN'],d:['VAR liczy wartość raz i nadaje jej nazwę. Kod jest czytelniejszy i szybszy.','VAR computes a value once and gives it a name. The code becomes more readable and faster.'],c:
`Zysk % =
VAR Przychod = [Sprzedaż]
VAR Koszt = SUM ( Sprzedaz[Koszt] )
VAR Zysk = Przychod - Koszt
RETURN
    DIVIDE ( Zysk, Przychod )`},
{g:['CALCULATE i filtry','CALCULATE & filters'],t:['CALCULATE z prostym filtrem','CALCULATE with a simple filter'],d:['CALCULATE zmienia kontekst filtra. To najważniejsza funkcja DAX.','CALCULATE changes the filter context. It is the most important DAX function.'],c:
`Sprzedaż Polska =
CALCULATE ( [Sprzedaż], Klienci[Kraj] = "Polska" )

Sprzedaż PL lub DE =
CALCULATE ( [Sprzedaż], Klienci[Kraj] IN { "Polska", "Niemcy" } )`},
{g:['CALCULATE i filtry','CALCULATE & filters'],t:['Udział w całości (% of total)','Share of total (% of total)'],d:['REMOVEFILTERS (lub ALL) usuwa filtr, żeby mianownik obejmował wszystkie wiersze.','REMOVEFILTERS (or ALL) removes a filter so the denominator covers all rows.'],c:
`Udział % w całości =
VAR Biezaca = [Sprzedaż]
VAR Calosc =
    CALCULATE ( [Sprzedaż], REMOVEFILTERS ( Produkty ) )
RETURN
    DIVIDE ( Biezaca, Calosc )`},
{g:['CALCULATE i filtry','CALCULATE & filters'],t:['Udział w zaznaczeniu: ALLSELECTED','Share of selection: ALLSELECTED'],d:['Mianownikiem jest suma tego, co użytkownik zaznaczył we fragmentatorach, a nie cała tabela.','The denominator is the total of what the user selected in slicers, not the whole table.'],c:
`Udział % w zaznaczeniu =
DIVIDE (
    [Sprzedaż],
    CALCULATE ( [Sprzedaż], ALLSELECTED ( Produkty[Kategoria] ) )
)`},
{g:['CALCULATE i filtry','CALCULATE & filters'],t:['FILTER na mierze','FILTER on a measure'],d:['Gdy warunek dotyczy miary (a nie kolumny), użyj FILTER na tabeli lub kolumnie.','When the condition uses a measure (not a column), use FILTER over a table or column.'],c:
`Sprzedaż dużych klientów =
CALCULATE (
    [Sprzedaż],
    FILTER ( VALUES ( Klienci[KlientID] ), [Sprzedaż] > 100000 )
)`},
{g:['CALCULATE i filtry','CALCULATE & filters'],t:['Nieaktywna relacja: USERELATIONSHIP','Inactive relationship: USERELATIONSHIP'],d:['Np. kalendarz połączony aktywnie z datą zamówienia, a nieaktywnie z datą wysyłki.','E.g. the calendar is related actively to the order date and inactively to the ship date.'],c:
`Sprzedaż wg daty wysyłki =
CALCULATE (
    [Sprzedaż],
    USERELATIONSHIP ( Sprzedaz[DataWysylki], Kalendarz[Date] )
)`},
{g:['Iteratory (X)','Iterators (X)'],t:['SUMX i AVERAGEX: wiersz po wierszu','SUMX and AVERAGEX: row by row'],d:['Liczą wyrażenie w każdym wierszu, a potem sumują lub uśredniają. Potrzebne, gdy nie ma gotowej kolumny wartości.','They evaluate an expression for each row, then sum or average it. Needed when there is no ready value column.'],c:
`Wartość sprzedaży =
SUMX ( Sprzedaz, Sprzedaz[Ilosc] * Sprzedaz[CenaJedn] )

Średnia sprzedaż na klienta =
AVERAGEX ( VALUES ( Klienci[KlientID] ), [Sprzedaż] )`},
{g:['Czas','Time intelligence'],t:['Tabela kalendarza','Calendar table'],d:['Funkcje czasu wymagają tabeli dat: oznacz ją jako tabelę dat i połącz z kolumną daty w tabeli faktów.','Time functions need a date table: mark it as a date table and relate it to the date column of the fact table.'],c:
`Kalendarz =
ADDCOLUMNS (
    CALENDAR ( DATE ( 2022, 1, 1 ), DATE ( 2026, 12, 31 ) ),
    "Rok", YEAR ( [Date] ),
    "Miesiąc nr", MONTH ( [Date] ),
    "Miesiąc", FORMAT ( [Date], "MMM" ),
    "Rok-Miesiąc", FORMAT ( [Date], "YYYY-MM" ),
    "Kwartał", "Q" & QUARTER ( [Date] ),
    "Dzień tygodnia nr", WEEKDAY ( [Date], 2 )
)`},
{g:['Czas','Time intelligence'],t:['Od początku roku i miesiąca (YTD, MTD)','Year-to-date and month-to-date (YTD, MTD)'],d:['Narastająco w ramach roku lub miesiąca. Dla roku obrotowego podaj datę końca roku.','Running total within the year or month. For a fiscal year, pass the year-end date.'],c:
`Sprzedaż YTD =
TOTALYTD ( [Sprzedaż], Kalendarz[Date] )

Sprzedaż MTD =
TOTALMTD ( [Sprzedaż], Kalendarz[Date] )

-- rok obrotowy kończący się 30 czerwca
Sprzedaż YTD fiskalny =
TOTALYTD ( [Sprzedaż], Kalendarz[Date], "6/30" )`},
{g:['Czas','Time intelligence'],t:['Rok do roku (PY, r/r %)','Year over year (PY, YoY %)'],d:['Ten sam okres rok wcześniej i procentowa zmiana.','The same period a year earlier and the percentage change.'],c:
`Sprzedaż PY =
CALCULATE ( [Sprzedaż], SAMEPERIODLASTYEAR ( Kalendarz[Date] ) )

Zmiana r/r =
[Sprzedaż] - [Sprzedaż PY]

Zmiana r/r % =
DIVIDE ( [Sprzedaż] - [Sprzedaż PY], [Sprzedaż PY] )`},
{g:['Czas','Time intelligence'],t:['Suma krocząca 12 miesięcy','Rolling 12-month total'],d:['Suma z ostatnich 12 miesięcy względem ostatniej daty w bieżącym kontekście.','Sum of the last 12 months up to the last date in the current context.'],c:
`Sprzedaż 12M kroczące =
CALCULATE (
    [Sprzedaż],
    DATESINPERIOD ( Kalendarz[Date], MAX ( Kalendarz[Date] ), -12, MONTH )
)`},
{g:['Czas','Time intelligence'],t:['Suma narastająco (bez resetu)','Running total (no reset)'],d:['Suma od początku danych do bieżącej daty.','Sum from the start of the data up to the current date.'],c:
`Sprzedaż narastająco =
VAR OstatniaData = MAX ( Kalendarz[Date] )
RETURN
    CALCULATE (
        [Sprzedaż],
        Kalendarz[Date] <= OstatniaData,
        REMOVEFILTERS ( Kalendarz )
    )`},
{g:['Ranking','Ranking'],t:['RANKX: miejsce w rankingu','RANKX: rank position'],d:['Miejsce produktu wg sprzedaży. ALL sprawia, że porównujemy ze wszystkimi produktami.','A product\'s rank by sales. ALL makes it compare against all products.'],c:
`Ranking produktu =
IF (
    HASONEVALUE ( Produkty[Produkt] ),
    RANKX ( ALL ( Produkty[Produkt] ), [Sprzedaż], , DESC, DENSE )
)`},
{g:['Ranking','Ranking'],t:['Sprzedaż top 10 produktów: TOPN','Top 10 products sales: TOPN'],d:['TOPN zwraca 10 najlepszych wierszy, a CALCULATE liczy na nich miarę.','TOPN returns the 10 best rows and CALCULATE evaluates the measure over them.'],c:
`Sprzedaż TOP 10 =
CALCULATE (
    [Sprzedaż],
    TOPN ( 10, ALL ( Produkty[Produkt] ), [Sprzedaż], DESC )
)`},
{g:['Kolumny kalkulowane','Calculated columns'],t:['RELATED i RELATEDTABLE','RELATED and RELATEDTABLE'],d:['RELATED pobiera wartość z tabeli po stronie „jeden”. RELATEDTABLE zwraca powiązane wiersze ze strony „wiele”.','RELATED fetches a value from the "one" side table. RELATEDTABLE returns the related rows from the "many" side.'],c:
`-- kolumna w tabeli Sprzedaz
Kategoria = RELATED ( Produkty[Kategoria] )

-- kolumna w tabeli Klienci
Obrót klienta = SUMX ( RELATEDTABLE ( Sprzedaz ), Sprzedaz[Kwota] )`},
{g:['Kolumny kalkulowane','Calculated columns'],t:['SWITCH(TRUE()): przedziały','SWITCH(TRUE()): buckets'],d:['Czytelna alternatywa dla zagnieżdżonych IF.','A readable alternative to nested IFs.'],c:
`Przedział kwoty =
SWITCH (
    TRUE (),
    Sprzedaz[Kwota] < 1000, "Mała",
    Sprzedaz[Kwota] < 10000, "Średnia",
    "Duża"
)`},
{g:['Przydatne','Useful'],t:['SELECTEDVALUE: wybór z fragmentatora','SELECTEDVALUE: slicer selection'],d:['Zwraca zaznaczoną wartość, gdy wybrana jest dokładnie jedna; w przeciwnym razie wartość domyślną.','Returns the selected value when exactly one is selected; otherwise the default value.'],c:
`Tytuł raportu =
"Sprzedaż: " & SELECTEDVALUE ( Klienci[Region], "wszystkie regiony" )`},
{g:['Przydatne','Useful'],t:['Inna wartość w wierszu sumy: ISINSCOPE','Different value in the total row: ISINSCOPE'],d:['Pozwala pokazać wartość tylko w wierszach szczegółowych, a w sumie tabeli zostawić puste pole.','Shows the value only on detail rows and leaves the table total blank.'],c:
`Sprzedaż (bez sumy) =
IF ( ISINSCOPE ( Produkty[Produkt] ), [Sprzedaż] )`},
{g:['Przydatne','Useful'],t:['Lista wartości jako tekst: CONCATENATEX','List of values as text: CONCATENATEX'],d:['Skleja wartości w jeden tekst, np. do etykiety lub tytułu.','Joins values into one text, e.g. for a label or title.'],c:
`Wybrane regiony =
CONCATENATEX (
    VALUES ( Klienci[Region] ),
    Klienci[Region],
    ", ",
    Klienci[Region], ASC
)`},
{g:['Przydatne','Useful'],t:['Zapytanie DAX: EVALUATE','DAX query: EVALUATE'],d:['Zwraca tabelę wynikową w widoku zapytań DAX lub w DAX Studio. Przydatne do sprawdzania miar.','Returns a result table in DAX query view or DAX Studio. Handy for testing measures.'],c:
`EVALUATE
SUMMARIZECOLUMNS (
    Kalendarz[Rok],
    Produkty[Kategoria],
    "Sprzedaż", [Sprzedaż],
    "Sprzedaż PY", [Sprzedaż PY]
)
ORDER BY Kalendarz[Rok], Produkty[Kategoria]`}
],

/* ================= DAX: ROZSZERZONY ================= */
adv: [
{g:['Kontekst','Context'],t:['Przejście kontekstu w kolumnie kalkulowanej','Context transition in a calculated column'],d:['Miara użyta w kolumnie kalkulowanej działa jak CALCULATE: liczy się tylko dla bieżącego wiersza. Sama funkcja SUM policzy całą tabelę.','A measure used in a calculated column acts like CALCULATE: it is computed for the current row only. A bare SUM computes the whole table.'],c:
`-- kolumny w tabeli Klienci
Obrót (miara) = [Sprzedaż]                          -- obrót tego klienta
Obrót (CALCULATE) = CALCULATE ( SUM ( Sprzedaz[Kwota] ) ) -- to samo
Obrót (błędnie) = SUM ( Sprzedaz[Kwota] )            -- suma CAŁEJ tabeli w każdym wierszu`},
{g:['Kontekst','Context'],t:['Poprawne sumy w wierszu „Razem”','Correct totals in the Total row'],d:['Gdy miara ma warunek (np. próg premii), suma tabeli liczy warunek dla całości. SUMX po kluczu liczy go osobno dla każdego wiersza i sumuje.','When a measure has a condition (e.g. a bonus threshold), the total evaluates it on the grand total. SUMX over the key evaluates it per row and adds up.'],c:
`Premia =
SUMX (
    VALUES ( Handlowcy[HandlowiecID] ),
    VAR S = [Sprzedaż]
    RETURN
        IF ( S > 100000, S * 0.05, 0 )
)`},
{g:['Filtry zaawansowane','Advanced filtering'],t:['KEEPFILTERS: nie nadpisuj filtra','KEEPFILTERS: do not override the filter'],d:['Zwykły filtr w CALCULATE zastępuje filtr z wizualizacji. KEEPFILTERS łączy oba (część wspólna).','A plain CALCULATE filter replaces the visual\'s filter. KEEPFILTERS intersects both.'],c:
`Sprzedaż czerwone (nadpisuje) =
CALCULATE ( [Sprzedaż], Produkty[Kolor] = "Czerwony" )

Sprzedaż czerwone (zachowuje) =
CALCULATE ( [Sprzedaż], KEEPFILTERS ( Produkty[Kolor] = "Czerwony" ) )`},
{g:['Filtry zaawansowane','Advanced filtering'],t:['Budżet na innym poziomie: TREATAS','Budget at a different grain: TREATAS'],d:['Budżet jest miesięczny i po kategoriach, a sprzedaż dzienna i po produktach. TREATAS przenosi filtry bez relacji w modelu.','The budget is monthly by category, sales are daily by product. TREATAS transfers filters without a model relationship.'],c:
`Budżet =
CALCULATE (
    SUM ( Budzet[Kwota] ),
    TREATAS ( VALUES ( Kalendarz[Rok-Miesiąc] ), Budzet[RokMiesiac] ),
    TREATAS ( VALUES ( Produkty[Kategoria] ), Budzet[Kategoria] )
)

Wykonanie budżetu % =
DIVIDE ( [Sprzedaż], [Budżet] )`},
{g:['Filtry zaawansowane','Advanced filtering'],t:['Nowi klienci w okresie','New customers in the period'],d:['Klienci, którzy kupili w wybranym okresie, a nigdy wcześniej. EXCEPT odejmuje jedną listę od drugiej.','Customers who bought in the selected period but never before. EXCEPT subtracts one list from another.'],c:
`Nowi klienci =
VAR PoczatekOkresu = MIN ( Kalendarz[Date] )
VAR KlienciTeraz = VALUES ( Sprzedaz[KlientID] )
VAR KlienciWczesniej =
    CALCULATETABLE (
        VALUES ( Sprzedaz[KlientID] ),
        Kalendarz[Date] < PoczatekOkresu,
        REMOVEFILTERS ( Kalendarz )
    )
RETURN
    COUNTROWS ( EXCEPT ( KlienciTeraz, KlienciWczesniej ) )`},
{g:['Segmentacja','Segmentation'],t:['Analiza ABC (Pareto)','ABC analysis (Pareto)'],d:['Udział narastający produktów od największego. Klasa A to produkty do 80% sprzedaży, B do 95%, reszta to C.','Cumulative share of products from the largest. Class A covers up to 80% of sales, B up to 95%, the rest is C.'],c:
`Udział narastający % =
VAR SprzedazProduktu = [Sprzedaż]
VAR Wszystkie =
    ADDCOLUMNS ( ALLSELECTED ( Produkty[Produkt] ), "@S", [Sprzedaż] )
VAR Narastajaco =
    SUMX ( FILTER ( Wszystkie, [@S] >= SprzedazProduktu ), [@S] )
RETURN
    IF (
        NOT ISBLANK ( SprzedazProduktu ),
        DIVIDE ( Narastajaco, SUMX ( Wszystkie, [@S] ) )
    )

Klasa ABC =
VAR U = [Udział narastający %]
RETURN
    SWITCH ( TRUE (), ISBLANK ( U ), BLANK (), U <= 0.8, "A", U <= 0.95, "B", "C" )`},
{g:['Segmentacja','Segmentation'],t:['Segmentacja dynamiczna klientów','Dynamic customer segmentation'],d:['Tabela Segmenty (Segment, Od, Do) nie ma relacji z modelem. Miara liczy klientów, których obrót mieści się w przedziale segmentu.','The Segmenty table (Segment, Od, Do) has no relationships. The measure counts customers whose revenue falls in the segment range.'],c:
`Segmenty =
DATATABLE (
    "Segment", STRING, "Od", DOUBLE, "Do", DOUBLE,
    {
        { "Mały", 0, 10000 },
        { "Średni", 10000, 100000 },
        { "Duży", 100000, 999999999 }
    }
)

Klienci w segmencie =
COUNTROWS (
    FILTER (
        VALUES ( Klienci[KlientID] ),
        VAR Obrot = [Sprzedaż]
        RETURN
            Obrot >= MIN ( Segmenty[Od] )
                && Obrot < MAX ( Segmenty[Do] )
    )
)`},
{g:['Czas zaawansowany','Advanced time'],t:['Średnia krocząca 3 miesięcy','3-month moving average'],d:['Średnia miesięcznej sprzedaży z 3 ostatnich miesięcy. Działa też, gdy na osi jest rok i miesiąc.','Average monthly sales over the last 3 months. Works even with year and month on the axis.'],c:
`Średnia 3M =
VAR Okres =
    DATESINPERIOD ( Kalendarz[Date], MAX ( Kalendarz[Date] ), -3, MONTH )
VAR Miesiace =
    CALCULATETABLE ( VALUES ( Kalendarz[Rok-Miesiąc] ), Okres )
RETURN
    CALCULATE (
        AVERAGEX ( Miesiace, [Sprzedaż] ),
        REMOVEFILTERS ( Kalendarz )
    )`},
{g:['Czas zaawansowany','Advanced time'],t:['Miesiąc do miesiąca (m/m)','Month over month (MoM)'],d:['DATEADD przesuwa okres o dowolną liczbę dni, miesięcy, kwartałów lub lat.','DATEADD shifts the period by any number of days, months, quarters or years.'],c:
`Sprzedaż poprz. miesiąc =
CALCULATE ( [Sprzedaż], DATEADD ( Kalendarz[Date], -1, MONTH ) )

Zmiana m/m % =
DIVIDE (
    [Sprzedaż] - [Sprzedaż poprz. miesiąc],
    [Sprzedaż poprz. miesiąc]
)`},
{g:['Czas zaawansowany','Advanced time'],t:['YTD bez przyszłych miesięcy','YTD without future months'],d:['Ukrywa wartości YTD dla dat po ostatniej sprzedaży, żeby linia na wykresie nie ciągnęła się płasko do końca roku.','Hides YTD values after the last sales date so the chart line does not run flat to year end.'],c:
`Sprzedaż YTD (do dziś) =
VAR OstatniaSprzedaz =
    CALCULATE ( MAX ( Sprzedaz[Data] ), REMOVEFILTERS () )
RETURN
    IF (
        MIN ( Kalendarz[Date] ) <= OstatniaSprzedaz,
        TOTALYTD ( [Sprzedaż], Kalendarz[Date] )
    )`},
{g:['Czas zaawansowany','Advanced time'],t:['Stan na koniec okresu (np. magazyn)','Closing balance (e.g. stock)'],d:['Stanów nie sumuje się po czasie. LASTNONBLANK bierze ostatni dzień, w którym jest stan.','Balances must not be summed over time. LASTNONBLANK takes the last day that has a balance.'],c:
`Stan magazynu =
CALCULATE (
    SUM ( Magazyn[Ilosc] ),
    LASTNONBLANK (
        Kalendarz[Date],
        CALCULATE ( SUM ( Magazyn[Ilosc] ) )
    )
)`},
{g:['Interaktywność','Interactivity'],t:['Wybór miary przez użytkownika','User-selected measure'],d:['Tabela z nazwami miar (bez relacji) jako fragmentator. SWITCH zwraca wybraną miarę. Alternatywa: parametry pól w Power BI.','A table of measure names (no relationships) used as a slicer. SWITCH returns the chosen measure. Alternative: field parameters in Power BI.'],c:
`WyborMiary =
DATATABLE ( "Miara", STRING, { { "Sprzedaż" }, { "Marża %" }, { "Liczba transakcji" } } )

Wybrana miara =
SWITCH (
    SELECTEDVALUE ( WyborMiary[Miara] ),
    "Sprzedaż", [Sprzedaż],
    "Marża %", [Marża %],
    "Liczba transakcji", [Liczba transakcji],
    [Sprzedaż]
)`},
{g:['Interaktywność','Interactivity'],t:['Kolor z miary (formatowanie warunkowe)','Colour from a measure (conditional formatting)'],d:['Ustaw w formatowaniu warunkowym: Styl formatu = Wartość pola, a jako pole wybierz tę miarę.','In conditional formatting choose Format style = Field value and pick this measure.'],c:
`Kolor zmiany =
SWITCH (
    TRUE (),
    ISBLANK ( [Zmiana r/r %] ), BLANK (),
    [Zmiana r/r %] < 0, "#E4002B",
    "#1A7F37"
)`},
{g:['Model i bezpieczeństwo','Model & security'],t:['Grupa obliczeń: YTD, PY, r/r %','Calculation group: YTD, PY, YoY %'],d:['Jedna grupa obliczeń działa dla każdej miary. Utwórz ją w widoku modelu lub w Tabular Editor.','One calculation group works for every measure. Create it in model view or Tabular Editor.'],c:
`-- element "Bieżący"
SELECTEDMEASURE ()

-- element "YTD"
CALCULATE ( SELECTEDMEASURE (), DATESYTD ( Kalendarz[Date] ) )

-- element "PY"
CALCULATE ( SELECTEDMEASURE (), SAMEPERIODLASTYEAR ( Kalendarz[Date] ) )

-- element "r/r %"
VAR Biezaca = SELECTEDMEASURE ()
VAR Poprzednia =
    CALCULATE ( SELECTEDMEASURE (), SAMEPERIODLASTYEAR ( Kalendarz[Date] ) )
RETURN
    DIVIDE ( Biezaca - Poprzednia, Poprzednia )`},
{g:['Model i bezpieczeństwo','Model & security'],t:['Zabezpieczenia na poziomie wierszy (RLS)','Row-level security (RLS)'],d:['Filtr roli: każdy handlowiec widzi tylko swoje dane. Wpisz w Modelowanie → Zarządzaj rolami na tabeli Handlowcy.','Role filter: each salesperson sees only their own data. Enter it in Modeling → Manage roles on the Handlowcy table.'],c:
`-- filtr DAX roli na tabeli Handlowcy
Handlowcy[Email] = USERPRINCIPALNAME ()

-- kierownik widzi swój region
Handlowcy[Region]
    = LOOKUPVALUE (
        Kierownicy[Region],
        Kierownicy[Email], USERPRINCIPALNAME ()
    )`},
{g:['Model i bezpieczeństwo','Model & security'],t:['Hierarchia rodzic–dziecko: PATH','Parent–child hierarchy: PATH'],d:['Spłaszcza strukturę przełożonych do kolumn poziomów, które można użyć w macierzy.','Flattens a manager structure into level columns that can be used in a matrix.'],c:
`-- kolumny w tabeli Pracownicy
Ścieżka = PATH ( Pracownicy[PracownikID], Pracownicy[PrzelozonyID] )

Głębokość = PATHLENGTH ( Pracownicy[Ścieżka] )

Poziom 1 =
LOOKUPVALUE (
    Pracownicy[Nazwisko],
    Pracownicy[PracownikID], PATHITEM ( Pracownicy[Ścieżka], 1, INTEGER )
)

Poziom 2 =
LOOKUPVALUE (
    Pracownicy[Nazwisko],
    Pracownicy[PracownikID], PATHITEM ( Pracownicy[Ścieżka], 2, INTEGER )
)`}
]},

/* ================= SQL: PODSTAWY ================= */
sql: { basic: [
{g:['Podstawy','Basics'],t:['SELECT, WHERE, ORDER BY','SELECT, WHERE, ORDER BY'],d:['Pobranie wybranych kolumn, filtr i sortowanie. W raportach unikaj SELECT *.','Selecting columns, filtering and sorting. Avoid SELECT * in reports.'],c:
`SELECT KlientID, Nazwa, Miasto
FROM Klienci
WHERE Kraj = 'Polska'
  AND Aktywny = 1
ORDER BY Nazwa;`},
{g:['Podstawy','Basics'],t:['Filtry: IN, BETWEEN, LIKE, IS NULL','Filters: IN, BETWEEN, LIKE, IS NULL'],d:['Najczęstsze operatory w WHERE.','The most common WHERE operators.'],c:
`SELECT *
FROM Faktury
WHERE Region IN ('Północ', 'Południe')
  AND DataFaktury BETWEEN '2026-01-01' AND '2026-03-31'
  AND Nazwa LIKE 'ABC%'        -- zaczyna się od ABC
  AND DataZaplaty IS NULL;     -- niezapłacone`},
{g:['Podstawy','Basics'],t:['Pierwsze N wierszy','First N rows'],d:['Składnia różni się między bazami.','The syntax differs between databases.'],c:
`-- SQL Server
SELECT TOP 10 * FROM Sprzedaz ORDER BY Kwota DESC;

-- PostgreSQL, MySQL, SAP HANA
SELECT * FROM Sprzedaz ORDER BY Kwota DESC LIMIT 10;

-- Oracle 12c+ / standard SQL
SELECT * FROM Sprzedaz ORDER BY Kwota DESC
FETCH FIRST 10 ROWS ONLY;`},
{g:['Grupowanie','Grouping'],t:['GROUP BY z sumą i liczbą','GROUP BY with sum and count'],d:['Każda kolumna w SELECT musi być w GROUP BY albo w funkcji agregującej.','Every SELECT column must be in GROUP BY or inside an aggregate function.'],c:
`SELECT
    Region,
    COUNT(*)                 AS LiczbaFaktur,
    COUNT(DISTINCT KlientID) AS LiczbaKlientow,
    SUM(Kwota)               AS Suma,
    AVG(Kwota)               AS Srednia
FROM Faktury
GROUP BY Region
ORDER BY Suma DESC;`},
{g:['Grupowanie','Grouping'],t:['HAVING: filtr po agregacji','HAVING: filter after aggregation'],d:['WHERE filtruje wiersze przed grupowaniem, HAVING po grupowaniu.','WHERE filters rows before grouping, HAVING after grouping.'],c:
`SELECT KlientID, SUM(Kwota) AS Obrot
FROM Faktury
WHERE DataFaktury >= '2026-01-01'
GROUP BY KlientID
HAVING SUM(Kwota) > 100000;`},
{g:['Grupowanie','Grouping'],t:['Sprzedaż miesięczna','Monthly sales'],d:['Grupowanie po roku i miesiącu. Funkcje dat różnią się między bazami.','Grouping by year and month. Date functions differ between databases.'],c:
`-- SQL Server
SELECT YEAR(Data) AS Rok, MONTH(Data) AS Miesiac, SUM(Kwota) AS Suma
FROM Sprzedaz
GROUP BY YEAR(Data), MONTH(Data)
ORDER BY Rok, Miesiac;

-- PostgreSQL: DATE_TRUNC('month', Data)
-- SAP HANA:   TO_VARCHAR(Data, 'YYYY-MM')`},
{g:['Złączenia (JOIN)','Joins'],t:['INNER JOIN i LEFT JOIN','INNER JOIN and LEFT JOIN'],d:['INNER zwraca tylko pasujące wiersze. LEFT zwraca wszystko z lewej tabeli, a brakujące dane jako NULL.','INNER returns only matching rows. LEFT returns everything from the left table and NULL for missing data.'],c:
`SELECT f.NrFaktury, f.Kwota, k.Nazwa
FROM Faktury f
INNER JOIN Klienci k ON k.KlientID = f.KlientID;

SELECT k.Nazwa, f.NrFaktury
FROM Klienci k
LEFT JOIN Faktury f ON f.KlientID = k.KlientID;`},
{g:['Złączenia (JOIN)','Joins'],t:['Rekordy bez dopasowania (anti-join)','Rows without a match (anti-join)'],d:['Np. klienci, którzy nie mają żadnej faktury.','E.g. customers without any invoice.'],c:
`SELECT k.KlientID, k.Nazwa
FROM Klienci k
WHERE NOT EXISTS (
    SELECT 1 FROM Faktury f WHERE f.KlientID = k.KlientID
);`},
{g:['Logika','Logic'],t:['CASE WHEN: warunki','CASE WHEN: conditions'],d:['Odpowiednik IF lub SWITCH w SQL.','The SQL equivalent of IF or SWITCH.'],c:
`SELECT NrFaktury, Kwota,
    CASE
        WHEN Kwota < 1000  THEN 'Mała'
        WHEN Kwota < 10000 THEN 'Średnia'
        ELSE 'Duża'
    END AS Przedzial
FROM Faktury;`},
{g:['Logika','Logic'],t:['NULL: COALESCE','NULL: COALESCE'],d:['Zamienia NULL na wartość domyślną. Działa we wszystkich bazach.','Replaces NULL with a default value. Works in every database.'],c:
`SELECT NrFaktury,
       COALESCE(Rabat, 0)         AS Rabat,
       Kwota - COALESCE(Rabat, 0) AS KwotaNetto
FROM Faktury;`},
{g:['Logika','Logic'],t:['CTE: zapytanie krok po kroku (WITH)','CTE: step-by-step query (WITH)'],d:['Dzieli złożone zapytanie na nazwane etapy. Czytelniejsze niż zagnieżdżone podzapytania.','Splits a complex query into named steps. More readable than nested subqueries.'],c:
`WITH Obroty AS (
    SELECT KlientID, SUM(Kwota) AS Obrot
    FROM Faktury
    GROUP BY KlientID
)
SELECT k.Nazwa, o.Obrot
FROM Obroty o
JOIN Klienci k ON k.KlientID = o.KlientID
WHERE o.Obrot > 50000
ORDER BY o.Obrot DESC;`},
{g:['Logika','Logic'],t:['UNION ALL: łączenie wyników','UNION ALL: combining results'],d:['Skleja wyniki zapytań o tych samych kolumnach. UNION dodatkowo usuwa duplikaty (wolniej).','Stacks query results with the same columns. UNION also removes duplicates (slower).'],c:
`SELECT 'Faktura' AS Typ, NrFaktury AS Numer, Kwota FROM Faktury
UNION ALL
SELECT 'Korekta', NrKorekty, -Kwota FROM Korekty;`},
{g:['Funkcje okna','Window functions'],t:['Ostatni rekord w grupie: ROW_NUMBER','Latest row per group: ROW_NUMBER'],d:['ROW_NUMBER numeruje wiersze w grupie; rn = 1 to np. najnowszy rekord.','ROW_NUMBER numbers rows within a group; rn = 1 is e.g. the newest row.'],c:
`WITH x AS (
    SELECT *,
        ROW_NUMBER() OVER (PARTITION BY KlientID ORDER BY DataZmiany DESC) AS rn
    FROM KlienciHistoria
)
SELECT * FROM x WHERE rn = 1;   -- ostatnia wersja każdego klienta`},
{g:['Funkcje okna','Window functions'],t:['Suma bieżąca i udział %','Running total and share %'],d:['SUM() OVER liczy sumy bez grupowania tabeli.','SUM() OVER computes totals without grouping the table.'],c:
`SELECT Data, Kwota,
    SUM(Kwota) OVER (ORDER BY Data
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS Narastajaco,
    100.0 * Kwota / SUM(Kwota) OVER ()                    AS UdzialProc
FROM Sprzedaz;`},
{g:['Funkcje okna','Window functions'],t:['Poprzedni okres: LAG','Previous period: LAG'],d:['Porównanie z poprzednim wierszem, np. miesiąc do miesiąca.','Compares with the previous row, e.g. month over month.'],c:
`WITH m AS (
    SELECT YEAR(Data) AS Rok, MONTH(Data) AS Mies, SUM(Kwota) AS Suma
    FROM Sprzedaz
    GROUP BY YEAR(Data), MONTH(Data)
)
SELECT Rok, Mies, Suma,
    LAG(Suma) OVER (ORDER BY Rok, Mies)        AS PoprzMies,
    Suma - LAG(Suma) OVER (ORDER BY Rok, Mies) AS Zmiana
FROM m;`},
{g:['Funkcje okna','Window functions'],t:['Top 3 w każdej grupie: DENSE_RANK','Top 3 per group: DENSE_RANK'],d:['Najlepsze 3 produkty w każdej kategorii.','The best 3 products in each category.'],c:
`WITH r AS (
    SELECT Kategoria, Produkt, SUM(Kwota) AS Suma,
        DENSE_RANK() OVER (PARTITION BY Kategoria ORDER BY SUM(Kwota) DESC) AS Miejsce
    FROM Sprzedaz
    GROUP BY Kategoria, Produkt
)
SELECT * FROM r WHERE Miejsce <= 3;`},
{g:['Zmiany danych','Changing data'],t:['UPDATE i DELETE: bezpiecznie','UPDATE and DELETE: safely'],d:['Zawsze najpierw uruchom SELECT z tym samym WHERE, a zmiany rób w transakcji.','Always run a SELECT with the same WHERE first, and change data inside a transaction.'],c:
`BEGIN TRANSACTION;

-- 1. sprawdź, co zostanie zmienione
SELECT * FROM Klienci WHERE Miasto = 'Warszawa ';

-- 2. zmiana
UPDATE Klienci SET Miasto = 'Warszawa' WHERE Miasto = 'Warszawa ';

-- 3. jeśli liczba wierszy się zgadza:
COMMIT;      -- albo ROLLBACK, aby cofnąć`},
{g:['SAP','SAP'],t:['SAP FI: saldo otwartych pozycji klientów (BSID)','SAP FI: open customer items balance (BSID)'],d:['BSID to otwarte pozycje odbiorców, KNA1 dane klienta. Schemat (np. SAPABAP1), mandant i firma zależą od systemu.','BSID holds open customer items, KNA1 customer master data. Schema (e.g. SAPABAP1), client and company code depend on the system.'],c:
`-- SAP HANA SQL
SELECT b.KUNNR AS Klient, k.NAME1 AS Nazwa,
       SUM(CASE WHEN b.SHKZG = 'H' THEN -b.DMBTR ELSE b.DMBTR END) AS Saldo,
       MIN(b.ZFBDT) AS NajstarszaData
FROM BSID b
JOIN KNA1 k ON k.MANDT = b.MANDT AND k.KUNNR = b.KUNNR
WHERE b.MANDT = '100'
  AND b.BUKRS = '1000'
GROUP BY b.KUNNR, k.NAME1
ORDER BY Saldo DESC;`},
{g:['SAP','SAP'],t:['SAP SD: zamówienia sprzedaży (VBAK, VBAP)','SAP SD: sales orders (VBAK, VBAP)'],d:['VBAK to nagłówek zamówienia, VBAP pozycje, MAKT nazwa materiału (SPRAS = \'L\' to polski). Daty w tabelach SAP to tekst RRRRMMDD.','VBAK is the order header, VBAP the items, MAKT the material text (SPRAS = \'E\' for English). Dates in SAP tables are YYYYMMDD text.'],c:
`SELECT h.VBELN AS Zamowienie, h.ERDAT AS Data, h.KUNNR AS Klient,
       p.POSNR AS Poz, p.MATNR AS Material, t.MAKTX AS Nazwa,
       p.KWMENG AS Ilosc, p.NETWR AS Netto, h.WAERK AS Waluta
FROM VBAK h
JOIN VBAP p ON p.MANDT = h.MANDT AND p.VBELN = h.VBELN
LEFT JOIN MAKT t ON t.MANDT = p.MANDT AND t.MATNR = p.MATNR AND t.SPRAS = 'L'
WHERE h.MANDT = '100'
  AND h.ERDAT >= '20260101';`},
{g:['SAP','SAP'],l:'ABAP',t:['ABAP Open SQL: odczyt do tabeli wewnętrznej','ABAP Open SQL: read into an internal table'],d:['Nowa składnia ABAP 7.50+: przecinki między polami, @ przed zmiennymi, deklaracja w miejscu.','Modern ABAP 7.50+ syntax: commas between fields, @ before host variables, inline declarations.'],c:
`SELECT vbeln, erdat, kunnr, netwr
  FROM vbak
  WHERE erdat >= @lv_data_od
    AND vkorg  = @lv_vkorg
  ORDER BY erdat DESCENDING
  INTO TABLE @DATA(lt_zamowienia)
  UP TO 100 ROWS.

LOOP AT lt_zamowienia INTO DATA(ls_zam).
  WRITE: / ls_zam-vbeln, ls_zam-erdat, ls_zam-netwr.
ENDLOOP.`},
{g:['SAP','SAP'],t:['SAP Business One: faktury sprzedaży (OINV, INV1)','SAP Business One: sales invoices (OINV, INV1)'],d:['OINV to nagłówki faktur, INV1 pozycje, OCRD kontrahenci. Baza SQL Server lub HANA.','OINV holds invoice headers, INV1 lines, OCRD business partners. SQL Server or HANA database.'],c:
`SELECT T0.DocNum, T0.DocDate, T0.CardCode, T2.CardName,
       T1.ItemCode, T1.Dscription, T1.Quantity, T1.LineTotal
FROM OINV T0
INNER JOIN INV1 T1 ON T1.DocEntry = T0.DocEntry
INNER JOIN OCRD T2 ON T2.CardCode = T0.CardCode
WHERE T0.DocDate >= '2026-01-01'
  AND T0.CANCELED = 'N'
ORDER BY T0.DocDate DESC;`}
],

/* ================= SQL: ROZSZERZONY ================= */
adv: [
{g:['Zaawansowane zapytania','Advanced queries'],t:['Tabela przestawna w SQL (agregacja warunkowa)','Pivot in SQL (conditional aggregation)'],d:['Miesiące jako kolumny. Działa w każdej bazie, w przeciwieństwie do PIVOT.','Months as columns. Works in every database, unlike PIVOT.'],c:
`SELECT Region,
    SUM(CASE WHEN MONTH(Data) = 1 THEN Kwota ELSE 0 END) AS Sty,
    SUM(CASE WHEN MONTH(Data) = 2 THEN Kwota ELSE 0 END) AS Lut,
    SUM(CASE WHEN MONTH(Data) = 3 THEN Kwota ELSE 0 END) AS Mar,
    SUM(Kwota) AS Razem
FROM Sprzedaz
WHERE Data >= '2026-01-01' AND Data < '2026-04-01'
GROUP BY Region
ORDER BY Razem DESC;`},
{g:['Zaawansowane zapytania','Advanced queries'],t:['Hierarchia: rekurencyjne CTE','Hierarchy: recursive CTE'],d:['Struktura przełożonych z poziomem. W SQL Server i Oracle pomiń słowo RECURSIVE.','A manager structure with levels. In SQL Server and Oracle omit the RECURSIVE keyword.'],c:
`WITH RECURSIVE Drzewo AS (
    SELECT PracownikID, Nazwisko, PrzelozonyID, 1 AS Poziom
    FROM Pracownicy
    WHERE PrzelozonyID IS NULL
    UNION ALL
    SELECT p.PracownikID, p.Nazwisko, p.PrzelozonyID, d.Poziom + 1
    FROM Pracownicy p
    JOIN Drzewo d ON p.PrzelozonyID = d.PracownikID
)
SELECT * FROM Drzewo
ORDER BY Poziom, Nazwisko;`},
{g:['Zaawansowane zapytania','Advanced queries'],t:['Wszystkie dni, także bez sprzedaży','Every day, including days without sales'],d:['Generuje kalendarz rekurencyjnie i dołącza sprzedaż, więc dni bez transakcji mają 0. Składnia SQL Server.','Generates a calendar recursively and joins sales, so days without transactions show 0. SQL Server syntax.'],c:
`WITH Dni AS (
    SELECT CAST('2026-01-01' AS date) AS Dzien
    UNION ALL
    SELECT DATEADD(day, 1, Dzien) FROM Dni WHERE Dzien < '2026-12-31'
)
SELECT d.Dzien, COALESCE(SUM(s.Kwota), 0) AS Sprzedaz
FROM Dni d
LEFT JOIN Sprzedaz s ON s.Data = d.Dzien
GROUP BY d.Dzien
ORDER BY d.Dzien
OPTION (MAXRECURSION 400);`},
{g:['Zaawansowane zapytania','Advanced queries'],t:['Wiekowanie należności','Receivables aging'],d:['Kwoty niezapłacone w przedziałach dni po terminie. Składnia SQL Server (DATEDIFF, GETDATE).','Unpaid amounts in overdue-day buckets. SQL Server syntax (DATEDIFF, GETDATE).'],c:
`WITH n AS (
    SELECT KlientID, Kwota,
           DATEDIFF(day, TerminPlatnosci, CAST(GETDATE() AS date)) AS DniPo
    FROM Naleznosci
    WHERE DataZaplaty IS NULL
)
SELECT KlientID,
    SUM(CASE WHEN DniPo <= 0 THEN Kwota ELSE 0 END)             AS Biezace,
    SUM(CASE WHEN DniPo BETWEEN 1 AND 30 THEN Kwota ELSE 0 END)  AS [1-30],
    SUM(CASE WHEN DniPo BETWEEN 31 AND 60 THEN Kwota ELSE 0 END) AS [31-60],
    SUM(CASE WHEN DniPo BETWEEN 61 AND 90 THEN Kwota ELSE 0 END) AS [61-90],
    SUM(CASE WHEN DniPo > 90 THEN Kwota ELSE 0 END)              AS [90+],
    SUM(Kwota) AS Razem
FROM n
GROUP BY KlientID
ORDER BY Razem DESC;`},
{g:['Funkcje okna zaawansowane','Advanced window functions'],t:['Średnia krocząca 7 dni','7-day moving average'],d:['Ramka ROWS liczy średnią z bieżącego i 6 poprzednich wierszy. Tabela musi mieć jeden wiersz na dzień.','The ROWS frame averages the current and 6 previous rows. The table needs one row per day.'],c:
`SELECT Data, Kwota,
    AVG(Kwota) OVER (ORDER BY Data
        ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS Srednia7Dni
FROM SprzedazDzienna
ORDER BY Data;`},
{g:['Funkcje okna zaawansowane','Advanced window functions'],t:['Analiza ABC (Pareto) w SQL','ABC analysis (Pareto) in SQL'],d:['Udział narastający od największego produktu i klasa A/B/C.','Cumulative share from the largest product and an A/B/C class.'],c:
`WITH p AS (
    SELECT ProduktID, SUM(Kwota) AS Suma
    FROM Sprzedaz
    GROUP BY ProduktID
), n AS (
    SELECT ProduktID, Suma,
        SUM(Suma) OVER (ORDER BY Suma DESC, ProduktID ROWS UNBOUNDED PRECEDING)
            * 1.0 / SUM(Suma) OVER () AS UdzialNarast
    FROM p
)
SELECT ProduktID, Suma, UdzialNarast,
    CASE WHEN UdzialNarast <= 0.8  THEN 'A'
         WHEN UdzialNarast <= 0.95 THEN 'B'
         ELSE 'C' END AS Klasa
FROM n
ORDER BY Suma DESC;`},
{g:['Funkcje okna zaawansowane','Advanced window functions'],t:['Kwartyle i percentyle: NTILE, PERCENT_RANK','Quartiles and percentiles: NTILE, PERCENT_RANK'],d:['Dzieli klientów na 4 równe grupy wg obrotu i podaje pozycję procentową.','Splits customers into 4 equal groups by revenue and gives the percent rank.'],c:
`SELECT KlientID, Obrot,
    NTILE(4) OVER (ORDER BY Obrot DESC) AS Kwartyl,
    ROUND(100 * PERCENT_RANK() OVER (ORDER BY Obrot), 1) AS Percentyl
FROM ObrotyKlientow;`},
{g:['Funkcje okna zaawansowane','Advanced window functions'],t:['Ciągi kolejnych dni (gaps and islands)','Consecutive-day streaks (gaps and islands)'],d:['Znajduje okresy co najmniej 3 kolejnych dni aktywności klienta. Data minus numer wiersza jest stała w ciągu. Składnia SQL Server.','Finds streaks of at least 3 consecutive active days per customer. Date minus row number is constant within a streak. SQL Server syntax.'],c:
`WITH d AS (
    SELECT KlientID, Data,
        DATEADD(day,
            -ROW_NUMBER() OVER (PARTITION BY KlientID ORDER BY Data),
            Data) AS Grupa
    FROM (SELECT DISTINCT KlientID, Data FROM Logowania) x
)
SELECT KlientID, MIN(Data) AS Od, MAX(Data) AS Do, COUNT(*) AS DniZRzedu
FROM d
GROUP BY KlientID, Grupa
HAVING COUNT(*) >= 3
ORDER BY KlientID, Od;`},
{g:['Zmiany danych','Changing data'],t:['Usuwanie duplikatów (zostaje najnowszy)','Deleting duplicates (keep the newest)'],d:['W SQL Server można usuwać przez CTE. Najpierw uruchom samo SELECT, żeby zobaczyć, co zniknie.','In SQL Server you can delete through a CTE. Run the SELECT alone first to see what will be removed.'],c:
`WITH x AS (
    SELECT *,
        ROW_NUMBER() OVER (PARTITION BY Email ORDER BY DataUtworzenia DESC) AS rn
    FROM Klienci
)
-- SELECT * FROM x WHERE rn > 1;   -- podgląd
DELETE FROM x WHERE rn > 1;`},
{g:['Zmiany danych','Changing data'],t:['MERGE: wstaw lub zaktualizuj (upsert)','MERGE: insert or update (upsert)'],d:['Synchronizuje tabelę z importem: aktualizuje zmienione rekordy i dodaje nowe. Składnia SQL Server.','Syncs a table with an import: updates changed rows and inserts new ones. SQL Server syntax.'],c:
`MERGE INTO Klienci AS t
USING KlienciImport AS s
    ON t.KlientID = s.KlientID
WHEN MATCHED AND EXISTS (SELECT t.Nazwa, t.Miasto
                         EXCEPT
                         SELECT s.Nazwa, s.Miasto) THEN   -- wykrywa też zmiany z/na NULL
    UPDATE SET t.Nazwa = s.Nazwa, t.Miasto = s.Miasto
WHEN NOT MATCHED BY TARGET THEN
    INSERT (KlientID, Nazwa, Miasto)
    VALUES (s.KlientID, s.Nazwa, s.Miasto);`},
{g:['Obiekty i wydajność','Objects & performance'],t:['Widok (VIEW) pod Power BI lub Excel','A VIEW for Power BI or Excel'],d:['Widok zapisuje zapytanie w bazie. Power BI i Excel podłączają się do niego jak do tabeli.','A view stores the query in the database. Power BI and Excel connect to it like a table.'],c:
`CREATE VIEW dbo.v_SprzedazMiesieczna AS
SELECT YEAR(s.Data)  AS Rok,
       MONTH(s.Data) AS Miesiac,
       k.Region,
       SUM(s.Kwota)  AS Suma,
       COUNT(*)      AS Transakcje
FROM dbo.Sprzedaz s
JOIN dbo.Klienci k ON k.KlientID = s.KlientID
GROUP BY YEAR(s.Data), MONTH(s.Data), k.Region;`},
{g:['Obiekty i wydajność','Objects & performance'],t:['Procedura składowana z parametrami','Stored procedure with parameters'],d:['Raport z parametrami dat i opcjonalnym regionem. Składnia SQL Server.','A report with date parameters and an optional region. SQL Server syntax.'],c:
`CREATE PROCEDURE dbo.RaportSprzedazy
    @DataOd date,
    @DataDo date,
    @Region nvarchar(50) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT k.Region, SUM(s.Kwota) AS Suma
    FROM dbo.Sprzedaz s
    JOIN dbo.Klienci k ON k.KlientID = s.KlientID
    WHERE s.Data >= @DataOd
      AND s.Data <  DATEADD(day, 1, @DataDo)
      AND (@Region IS NULL OR k.Region = @Region)
    GROUP BY k.Region;
END;

-- uruchomienie:
-- EXEC dbo.RaportSprzedazy '2026-01-01', '2026-03-31', N'Północ';`},
{g:['Obiekty i wydajność','Objects & performance'],t:['Szybkie filtry dat i indeks','Fast date filters and an index'],d:['Funkcja na kolumnie (np. YEAR) blokuje użycie indeksu. Filtruj zakresem dat.','A function on a column (e.g. YEAR) prevents index use. Filter with a date range.'],c:
`-- wolno: funkcja na kolumnie
SELECT KlientID, Kwota FROM Sprzedaz WHERE YEAR(Data) = 2026;

-- szybko: zakres dat
SELECT KlientID, Kwota FROM Sprzedaz
WHERE Data >= '2026-01-01' AND Data < '2027-01-01';

-- indeks pod to zapytanie (SQL Server)
CREATE INDEX IX_Sprzedaz_Data ON Sprzedaz (Data) INCLUDE (KlientID, Kwota);`},
{g:['SAP zaawansowany','Advanced SAP'],t:['SAP FI: wiekowanie należności (BSID, HANA)','SAP FI: receivables aging (BSID, HANA)'],d:['Termin = data bazowa ZFBDT + dni ZBD1T (uproszczenie: pierwszy termin skonta). Kwoty po stronie Ma (H) z minusem.','Due date = baseline date ZFBDT + ZBD1T days (simplified: first payment term). Credit (H) amounts are negative.'],c:
`WITH poz AS (
    SELECT b.KUNNR,
           CASE WHEN b.SHKZG = 'H' THEN -b.DMBTR ELSE b.DMBTR END AS Kwota,
           DAYS_BETWEEN(
               ADD_DAYS(TO_DATE(b.ZFBDT, 'YYYYMMDD'), b.ZBD1T),
               CURRENT_DATE) AS DniPo
    FROM BSID b
    WHERE b.MANDT = '100' AND b.BUKRS = '1000'
)
SELECT p.KUNNR AS Klient, k.NAME1 AS Nazwa,
    SUM(CASE WHEN DniPo <= 0 THEN Kwota ELSE 0 END)             AS "Bieżące",
    SUM(CASE WHEN DniPo BETWEEN 1 AND 30 THEN Kwota ELSE 0 END)  AS "1-30",
    SUM(CASE WHEN DniPo BETWEEN 31 AND 90 THEN Kwota ELSE 0 END) AS "31-90",
    SUM(CASE WHEN DniPo > 90 THEN Kwota ELSE 0 END)              AS "90+",
    SUM(Kwota) AS "Razem"
FROM poz p
JOIN KNA1 k ON k.MANDT = '100' AND k.KUNNR = p.KUNNR
GROUP BY p.KUNNR, k.NAME1
ORDER BY "Razem" DESC;`},
{g:['SAP zaawansowany','Advanced SAP'],t:['SAP S/4HANA: obroty kont z ACDOCA','SAP S/4HANA: account totals from ACDOCA'],d:['ACDOCA to dziennik uniwersalny. RLDNR = \'0L\' to księga główna, HSL kwota w walucie krajowej, POPER okres. Plan kont (KTOPL) i język tekstów dopasuj do systemu.','ACDOCA is the universal journal. RLDNR = \'0L\' is the leading ledger, HSL the local-currency amount, POPER the period. Adjust the chart of accounts (KTOPL) and text language.'],c:
`SELECT a.RACCT AS Konto, t.TXT50 AS Nazwa, a.POPER AS Okres,
       SUM(a.HSL) AS Kwota
FROM ACDOCA a
LEFT JOIN SKAT t
       ON t.MANDT = a.RCLNT AND t.SAKNR = a.RACCT
      AND t.KTOPL = 'INT' AND t.SPRAS = 'L'
WHERE a.RCLNT  = '100'
  AND a.RLDNR  = '0L'
  AND a.RBUKRS = '1000'
  AND a.GJAHR  = '2026'
GROUP BY a.RACCT, t.TXT50, a.POPER
ORDER BY a.RACCT, a.POPER;`},
{g:['SAP zaawansowany','Advanced SAP'],t:['SAP MM: otwarte zamówienia zakupu (EKKO, EKPO, EKET)','SAP MM: open purchase orders (EKKO, EKPO, EKET)'],d:['Ilość zamówiona minus przyjęta z harmonogramu dostaw. Pomija pozycje usunięte (LOEKZ) i zamknięte (ELIKZ).','Ordered minus received quantity from schedule lines. Skips deleted (LOEKZ) and completed (ELIKZ) items.'],c:
`SELECT p.EBELN AS Zamowienie, p.EBELP AS Poz,
       k.LIFNR AS Dostawca, l.NAME1 AS Nazwa,
       p.MATNR AS Material, p.TXZ01 AS Opis,
       SUM(e.MENGE)           AS Zamowiono,
       SUM(e.WEMNG)           AS Przyjeto,
       SUM(e.MENGE - e.WEMNG) AS DoDostawy,
       MIN(e.EINDT)           AS TerminDostawy
FROM EKKO k
JOIN EKPO p ON p.MANDT = k.MANDT AND p.EBELN = k.EBELN
JOIN EKET e ON e.MANDT = p.MANDT AND e.EBELN = p.EBELN AND e.EBELP = p.EBELP
JOIN LFA1 l ON l.MANDT = k.MANDT AND l.LIFNR = k.LIFNR
WHERE k.MANDT = '100'
  AND k.BUKRS = '1000'
  AND p.LOEKZ = ''
  AND p.ELIKZ = ''
GROUP BY p.EBELN, p.EBELP, k.LIFNR, l.NAME1, p.MATNR, p.TXZ01
HAVING SUM(e.MENGE - e.WEMNG) > 0
ORDER BY TerminDostawy;`},
{g:['SAP zaawansowany','Advanced SAP'],l:'ABAP',t:['ABAP: JOIN i agregacja w Open SQL','ABAP: JOIN and aggregation in Open SQL'],d:['Obroty klientów z zamówień w zadanym okresie, liczone w bazie danych (szybciej niż pętla w ABAP).','Customer totals from orders in a period, computed in the database (faster than an ABAP loop).'],c:
`SELECT FROM vbak AS h
  INNER JOIN vbap AS p ON p~vbeln = h~vbeln
  FIELDS h~kunnr,
         SUM( p~netwr )            AS netto,
         COUNT( DISTINCT h~vbeln ) AS liczba_zam
  WHERE h~erdat BETWEEN @lv_od AND @lv_do
  GROUP BY h~kunnr
  HAVING SUM( p~netwr ) > 10000
  ORDER BY netto DESCENDING
  INTO TABLE @DATA(lt_obroty).

cl_demo_output=>display( lt_obroty ).`},
{g:['SAP zaawansowany','Advanced SAP'],l:'ABAP',t:['ABAP: raport z ekranem wyboru i ALV','ABAP: report with selection screen and ALV'],d:['Kompletny raport: parametry, odczyt danych i tabela ALV z sortowaniem, filtrem i eksportem do Excela.','A complete report: parameters, data read and an ALV grid with sorting, filtering and Excel export.'],c:
`REPORT z_raport_zamowien.

TABLES vbak.
PARAMETERS p_vkorg TYPE vbak-vkorg OBLIGATORY.
SELECT-OPTIONS s_erdat FOR vbak-erdat.

START-OF-SELECTION.
  SELECT vbeln, erdat, kunnr, netwr, waerk
    FROM vbak
    WHERE vkorg = @p_vkorg
      AND erdat IN @s_erdat
    INTO TABLE @DATA(lt_dane).

  TRY.
      cl_salv_table=>factory(
        IMPORTING r_salv_table = DATA(lo_alv)
        CHANGING  t_table      = lt_dane ).
      lo_alv->get_functions( )->set_all( abap_true ).
      lo_alv->display( ).
    CATCH cx_salv_msg INTO DATA(lx_blad).
      MESSAGE lx_blad TYPE 'E'.
  ENDTRY.`}
]},

/* ================= VBA: PODSTAWY ================= */
vba: { basic: [
{g:['Pierwsze kroki','First steps'],t:['Pierwsze makro i gdzie je wkleić','Your first macro and where to paste it'],d:['Alt+F11 otwiera edytor VBA. Wstaw → Moduł, wklej kod i uruchom klawiszem F5. Plik zapisz jako .xlsm.','Alt+F11 opens the VBA editor. Insert → Module, paste the code and run it with F5. Save the file as .xlsm.'],c:
`Option Explicit   ' wymusza deklarowanie zmiennych

Sub PierwszeMakro()
    Range("A1").Value = "Witaj!"
    Range("A1").Font.Bold = True
End Sub`},
{g:['Pierwsze kroki','First steps'],t:['Zmienne i typy danych','Variables and data types'],d:['Dim deklaruje zmienną. Long dla liczb całkowitych, Double dla ułamków, String dla tekstu, Date dla dat.','Dim declares a variable. Long for whole numbers, Double for decimals, String for text, Date for dates.'],c:
`Sub Zmienne()
    Dim ilosc As Long
    Dim cena As Double
    Dim nazwa As String
    Dim dzis As Date

    ilosc = 5
    cena = 19.99
    nazwa = "Produkt A"
    dzis = Date

    Range("A2").Value = nazwa
    Range("B2").Value = ilosc * cena
    Range("C2").Value = dzis
End Sub`},
{g:['Zakresy i komórki','Ranges & cells'],t:['Range, Cells i formuły','Range, Cells and formulas'],d:['Range("A1") to adres jak w Excelu, Cells(wiersz, kolumna) wygodny w pętlach. Formuły wpisuje się po angielsku.','Range("A1") is an Excel-style address, Cells(row, column) is handy in loops. Formulas are written in English.'],c:
`Sub ZakresyIKomorki()
    With ThisWorkbook.Worksheets("Dane")
        .Range("A1").Value = "Nagłówek"
        .Cells(2, 1).Value = 100                ' wiersz 2, kolumna A
        .Range("B2:B10").Value = 0              ' cały zakres naraz
        .Range("C2").Formula = "=SUM(A2:B2)"     ' formuła po angielsku
        .Range("A1:C1").Font.Bold = True
        .Columns("A:C").AutoFit
    End With
End Sub`},
{g:['Zakresy i komórki','Ranges & cells'],t:['Ostatni wiersz i ostatnia kolumna','Last row and last column'],d:['Najważniejszy wzorzec VBA: znajdź koniec danych, zamiast wpisywać stały zakres.','The key VBA pattern: find the end of the data instead of hard-coding a range.'],c:
`Sub OstatniWiersz()
    Dim ws As Worksheet
    Dim ostW As Long, ostK As Long

    Set ws = ThisWorkbook.Worksheets("Dane")
    ostW = ws.Cells(ws.Rows.Count, "A").End(xlUp).Row
    ostK = ws.Cells(1, ws.Columns.Count).End(xlToLeft).Column

    MsgBox "Ostatni wiersz: " & ostW & vbLf & "Ostatnia kolumna: " & ostK
End Sub`},
{g:['Pętle i warunki','Loops & conditions'],t:['Pętla For po wierszach z If','For loop over rows with If'],d:['Przechodzi przez wiersze od 2 do ostatniego i wpisuje wynik w kolumnie D.','Walks rows 2 to the last one and writes a result in column D.'],c:
`Sub PetlaPoWierszach()
    Dim ws As Worksheet
    Dim i As Long, ostW As Long

    Set ws = ActiveSheet
    ostW = ws.Cells(ws.Rows.Count, "A").End(xlUp).Row

    For i = 2 To ostW
        If ws.Cells(i, "C").Value > 1000 Then
            ws.Cells(i, "D").Value = "Duża"
        Else
            ws.Cells(i, "D").Value = "Mała"
        End If
    Next i
End Sub`},
{g:['Pętle i warunki','Loops & conditions'],t:['For Each po zaznaczonych komórkach','For Each over selected cells'],d:['Zaokrągla liczby w zaznaczeniu do 2 miejsc. Pomija puste komórki i tekst.','Rounds numbers in the selection to 2 decimals. Skips empty cells and text.'],c:
`Sub ZaokraglijZaznaczenie()
    Dim c As Range
    For Each c In Selection
        If Not IsEmpty(c.Value) Then
            If IsNumeric(c.Value) And Not c.HasFormula Then
                c.Value = Round(c.Value, 2)
            End If
        End If
    Next c
End Sub`},
{g:['Pętle i warunki','Loops & conditions'],t:['Select Case zamiast wielu If','Select Case instead of many Ifs'],d:['Czytelny wybór wariantu. Przykład jako własna funkcja do użycia w arkuszu: =Ocena(B2).','A readable way to choose a branch. Example as a custom function for the sheet: =Ocena(B2).'],c:
`Function Ocena(punkty As Double) As String
    Select Case punkty
        Case Is >= 90: Ocena = "Bardzo dobry"
        Case Is >= 75: Ocena = "Dobry"
        Case Is >= 50: Ocena = "Dostateczny"
        Case Else:     Ocena = "Niedostateczny"
    End Select
End Function`},
{g:['Własne funkcje','Custom functions'],t:['Własna funkcja arkusza (UDF)','Custom worksheet function (UDF)'],d:['Function wklejona w module działa w arkuszu jak zwykła funkcja: =Brutto(A2) albo =Brutto(A2; 0,08).','A Function in a module works in the sheet like a built-in one: =Brutto(A2) or =Brutto(A2, 0.08).'],c:
`Function Brutto(netto As Double, Optional stawka As Double = 0.23) As Double
    Brutto = Round(netto * (1 + stawka), 2)
End Function`},
{g:['Arkusze i pliki','Sheets & files'],t:['Spis arkuszy z hiperłączami','Sheet index with hyperlinks'],d:['Dodaje na początku arkusz ze spisem wszystkich arkuszy i linkami do nich.','Adds a first sheet listing all sheets with links to them.'],c:
`Sub SpisArkuszy()
    Dim ws As Worksheet, spis As Worksheet
    Dim i As Long

    Set spis = ThisWorkbook.Worksheets.Add(Before:=ThisWorkbook.Worksheets(1))
    spis.Name = "Spis_" & Format(Now, "hhmmss")
    i = 1
    For Each ws In ThisWorkbook.Worksheets
        If ws.Name <> spis.Name Then
            spis.Hyperlinks.Add Anchor:=spis.Cells(i, 1), Address:="", _
                SubAddress:="'" & ws.Name & "'!A1", TextToDisplay:=ws.Name
            i = i + 1
        End If
    Next ws
End Sub`},
{g:['Arkusze i pliki','Sheets & files'],t:['Kopiowanie pasujących wierszy do innego arkusza','Copy matching rows to another sheet'],d:['Kopiuje nagłówek i wiersze, w których kolumna B = „Północ”, z arkusza Dane do arkusza Wynik.','Copies the header and rows where column B = "Północ" from sheet Dane to sheet Wynik.'],c:
`Sub KopiujPasujace()
    Dim src As Worksheet, dst As Worksheet
    Dim i As Long, ostW As Long, cel As Long

    Set src = ThisWorkbook.Worksheets("Dane")
    Set dst = ThisWorkbook.Worksheets("Wynik")
    dst.Cells.Clear
    src.Rows(1).Copy dst.Rows(1)
    cel = 2

    ostW = src.Cells(src.Rows.Count, "A").End(xlUp).Row
    For i = 2 To ostW
        If src.Cells(i, "B").Value = "Północ" Then
            src.Rows(i).Copy dst.Rows(cel)
            cel = cel + 1
        End If
    Next i
End Sub`},
{g:['Arkusze i pliki','Sheets & files'],t:['Sortowanie i filtr z usuwaniem wierszy','Sorting, and deleting rows with a filter'],d:['Sortuje dane po kolumnie C malejąco, a potem filtrem usuwa wiersze ze statusem „Anulowane” w kolumnie D.','Sorts by column C descending, then uses a filter to delete rows with status "Anulowane" in column D.'],c:
`Sub SortujIUsunAnulowane()
    Dim ws As Worksheet, dane As Range
    Set ws = ActiveSheet
    Set dane = ws.Range("A1").CurrentRegion

    dane.Sort Key1:=dane.Columns(3), Order1:=xlDescending, Header:=xlYes

    If dane.Rows.Count < 2 Then Exit Sub
    dane.AutoFilter Field:=4, Criteria1:="Anulowane"
    On Error Resume Next      ' brak pasujących wierszy to nie błąd
    dane.Offset(1).Resize(dane.Rows.Count - 1) _
        .SpecialCells(xlCellTypeVisible).EntireRow.Delete
    On Error GoTo 0
    ws.AutoFilterMode = False
End Sub`},
{g:['Arkusze i pliki','Sheets & files'],t:['Zapis arkusza do PDF','Save a sheet as PDF'],d:['Zapisuje aktywny arkusz jako PDF z datą w nazwie, w folderze skoroszytu.','Saves the active sheet as a PDF with the date in its name, in the workbook\'s folder.'],c:
`Sub ZapiszJakoPDF()
    Dim sciezka As String
    sciezka = ThisWorkbook.Path & Application.PathSeparator & _
              "Raport_" & Format(Date, "yyyy-mm-dd") & ".pdf"
    ActiveSheet.ExportAsFixedFormat Type:=xlTypePDF, Filename:=sciezka
    MsgBox "Zapisano: " & sciezka
End Sub`},
{g:['Interakcja','User interaction'],t:['MsgBox i InputBox','MsgBox and InputBox'],d:['Pyta o liczbę (Type:=1 przyjmuje tylko liczby) i o potwierdzenie. Rozpoznaje przycisk Anuluj.','Asks for a number (Type:=1 accepts numbers only) and for confirmation. Detects the Cancel button.'],c:
`Sub ZapytajUzytkownika()
    Dim prog As Variant
    Dim odp As VbMsgBoxResult

    prog = Application.InputBox("Podaj próg kwoty:", "Próg", 1000, Type:=1)
    If VarType(prog) = vbBoolean Then Exit Sub    ' kliknięto Anuluj

    odp = MsgBox("Zaznaczyć kwoty powyżej " & prog & "?", vbYesNo + vbQuestion)
    If odp = vbYes Then
        ' ... dalsza część makra ...
    End If
End Sub`},
{g:['Niezawodność','Reliability'],t:['Obsługa błędów','Error handling'],d:['Przy błędzie makro skacze do etykiety Blad, pokazuje komunikat i zawsze przywraca ustawienia Excela.','On error the macro jumps to the Blad label, shows a message and always restores Excel settings.'],c:
`Sub ZObslugaBledow()
    On Error GoTo Blad
    Application.ScreenUpdating = False

    ' ... właściwy kod makra ...
    ThisWorkbook.Worksheets("Raport").Range("A1").Value = Now

Koniec:
    Application.ScreenUpdating = True
    Exit Sub
Blad:
    MsgBox "Błąd " & Err.Number & ": " & Err.Description, vbExclamation
    Resume Koniec
End Sub`},
{g:['Niezawodność','Reliability'],t:['Przyspieszenie makra','Speeding up a macro'],d:['Wyłącza odświeżanie ekranu, przeliczanie i zdarzenia na czas pracy makra. Zawsze włączaj je z powrotem.','Turns off screen updating, calculation and events while the macro runs. Always turn them back on.'],c:
`Sub SzybkieMakro()
    With Application
        .ScreenUpdating = False
        .Calculation = xlCalculationManual
        .EnableEvents = False
    End With

    ' ... Twój kod ...

    With Application
        .Calculation = xlCalculationAutomatic
        .EnableEvents = True
        .ScreenUpdating = True
    End With
End Sub`},
{g:['Zdarzenia','Events'],t:['Automatyczny znacznik czasu po zmianie','Automatic timestamp on change'],d:['Wklej w module ARKUSZA (dwuklik na arkusz w edytorze VBA), nie w Module1. Po wpisaniu w kolumnie B wstawia datę i godzinę w kolumnie C.','Paste into the SHEET module (double-click the sheet in the VBA editor), not Module1. Typing in column B puts a timestamp in column C.'],c:
`Private Sub Worksheet_Change(ByVal Target As Range)
    Dim zmiana As Range, c As Range
    Set zmiana = Intersect(Target, Me.Range("B:B"))
    If zmiana Is Nothing Then Exit Sub

    Application.EnableEvents = False     ' żeby wpis w C nie wywołał zdarzenia ponownie
    For Each c In zmiana
        If c.Row > 1 Then c.Offset(0, 1).Value = Now
    Next c
    Application.EnableEvents = True
End Sub`}
],

/* ================= VBA: ROZSZERZONY ================= */
adv: [
{g:['Szybkie przetwarzanie','Fast processing'],t:['Tablice zamiast pętli po komórkach','Arrays instead of looping cells'],d:['Wczytuje cały zakres do pamięci, liczy i zapisuje wynik jednym ruchem. Nawet 100× szybciej przy dużych danych.','Loads the whole range into memory, computes, and writes the result in one go. Up to 100× faster on large data.'],c:
`Sub PrzetwarzanieTablica()
    Dim ws As Worksheet, dane As Variant, wynik() As Variant
    Dim i As Long, n As Long, ostW As Long

    Set ws = ThisWorkbook.Worksheets("Dane")
    ostW = ws.Cells(ws.Rows.Count, "A").End(xlUp).Row
    If ostW < 2 Then Exit Sub

    dane = ws.Range("A2:C" & ostW).Value     ' A = produkt, B = ilość, C = cena
    n = UBound(dane, 1)
    ReDim wynik(1 To n, 1 To 1)

    For i = 1 To n
        wynik(i, 1) = dane(i, 2) * dane(i, 3)
    Next i

    ws.Range("D1").Value = "Wartość"
    ws.Range("D2").Resize(n, 1).Value = wynik
End Sub`},
{g:['Szybkie przetwarzanie','Fast processing'],t:['Słownik (Dictionary): sumy wg klucza','Dictionary: totals by key'],d:['Sumuje kwoty wg regionu bez tabeli przestawnej. Wynik trafia do kolumn F:G.','Totals amounts by region without a pivot table. The result goes to columns F:G.'],c:
`Sub SumyWgKlucza()
    Dim ws As Worksheet, dane As Variant, d As Object
    Dim i As Long, w As Long, ostW As Long, k As Variant

    Set ws = ThisWorkbook.Worksheets("Dane")
    ostW = ws.Cells(ws.Rows.Count, "A").End(xlUp).Row
    If ostW < 2 Then Exit Sub
    dane = ws.Range("A2:B" & ostW).Value      ' A = region, B = kwota

    Set d = CreateObject("Scripting.Dictionary")
    For i = 1 To UBound(dane, 1)
        d(dane(i, 1)) = d(dane(i, 1)) + dane(i, 2)
    Next i

    ws.Range("F:G").ClearContents              ' usuń poprzedni wynik
    ws.Range("F1:G1").Value = Array("Region", "Suma")
    w = 2
    For Each k In d.Keys
        ws.Cells(w, "F").Value = k
        ws.Cells(w, "G").Value = d(k)
        w = w + 1
    Next k
End Sub`},
{g:['Szybkie przetwarzanie','Fast processing'],t:['Pasek postępu w pasku stanu','Progress in the status bar'],d:['Długie makro pokazuje postęp i czas, a DoEvents pozwala Excelowi odświeżyć okno.','A long macro shows progress and elapsed time; DoEvents lets Excel refresh the window.'],c:
`Sub ZPostepem()
    Dim i As Long, n As Long, start As Double
    n = 50000
    start = Timer

    For i = 1 To n
        ' ... praca na wierszu i ...
        If i Mod 1000 = 0 Then
            Application.StatusBar = "Przetworzono " & i & " z " & n & _
                " (" & Format(i / n, "0%") & ")"
            DoEvents
        End If
    Next i

    Application.StatusBar = False
    MsgBox "Gotowe w " & Format(Timer - start, "0.0") & " s"
End Sub`},
{g:['Pliki i foldery','Files & folders'],t:['Podział danych na osobne pliki wg regionu','Split data into separate files by region'],d:['Dla każdej wartości z kolumny A tworzy osobny plik .xlsx w folderze skoroszytu. Wartości nie mogą zawierać znaków zabronionych w nazwach plików.','Creates a separate .xlsx file for each value in column A, in the workbook\'s folder. Values must not contain characters invalid in file names.'],c:
`Sub PodzielNaPliki()
    Dim src As Worksheet, wb As Workbook
    Dim d As Object, k As Variant, dane As Variant
    Dim i As Long, ostW As Long, folder As String

    Set src = ThisWorkbook.Worksheets("Dane")
    folder = ThisWorkbook.Path & Application.PathSeparator
    ostW = src.Cells(src.Rows.Count, "A").End(xlUp).Row
    If ostW < 2 Then Exit Sub

    dane = src.Range("A1:A" & ostW).Value     ' wiersz 1 to nagłówek
    Set d = CreateObject("Scripting.Dictionary")
    For i = 2 To UBound(dane, 1)
        d(CStr(dane(i, 1))) = True
    Next i

    Application.ScreenUpdating = False
    For Each k In d.Keys
        src.Range("A1").CurrentRegion.AutoFilter Field:=1, Criteria1:=k
        Set wb = Workbooks.Add(xlWBATWorksheet)
        src.Range("A1").CurrentRegion.SpecialCells(xlCellTypeVisible) _
            .Copy wb.Worksheets(1).Range("A1")
        Application.DisplayAlerts = False   ' nadpisz istniejący plik bez pytania
        wb.SaveAs folder & k & ".xlsx", FileFormat:=xlOpenXMLWorkbook
        Application.DisplayAlerts = True
        wb.Close SaveChanges:=False
    Next k
    src.AutoFilterMode = False
    Application.ScreenUpdating = True
End Sub`},
{g:['Pliki i foldery','Files & folders'],t:['Scalanie wszystkich plików z folderu','Merge all files from a folder'],d:['Otwiera każdy plik .xlsx z podfolderu Import i dokleja dane z pierwszego arkusza do arkusza Zbiorczy (nagłówek tylko raz).','Opens every .xlsx in the Import subfolder and appends the first sheet\'s data to sheet Zbiorczy (header only once).'],c:
`Sub ScalPlikiZFolderu()
    Dim folder As String, plik As String
    Dim wb As Workbook, cel As Worksheet, zakres As Range
    Dim w As Long

    folder = ThisWorkbook.Path & Application.PathSeparator & "Import" & Application.PathSeparator
    Set cel = ThisWorkbook.Worksheets("Zbiorczy")
    cel.Cells.Clear
    w = 1

    Application.ScreenUpdating = False
    plik = Dir(folder & "*.xlsx")
    Do While plik <> ""
        Set wb = Workbooks.Open(folder & plik, ReadOnly:=True)
        Set zakres = wb.Worksheets(1).Range("A1").CurrentRegion
        If w = 1 Then
            zakres.Copy cel.Cells(w, 1)
            w = w + zakres.Rows.Count
        ElseIf zakres.Rows.Count > 1 Then
            zakres.Offset(1).Resize(zakres.Rows.Count - 1).Copy cel.Cells(w, 1)
            w = w + zakres.Rows.Count - 1
        End If
        wb.Close SaveChanges:=False
        plik = Dir()
    Loop
    Application.ScreenUpdating = True
    If w = 1 Then MsgBox "Brak plików .xlsx w folderze " & folder Else _
        MsgBox "Scalono. Wierszy danych: " & w - 2
End Sub`},
{g:['Pliki i foldery','Files & folders'],t:['Okno wyboru folderu i pliku','Folder and file picker'],d:['Funkcje pomocnicze: zwracają ścieżkę wybraną przez użytkownika albo pusty tekst po anulowaniu.','Helper functions: return the path the user picked, or an empty string on cancel.'],c:
`Function WybierzFolder() As String
    With Application.FileDialog(msoFileDialogFolderPicker)
        .Title = "Wybierz folder"
        If .Show = -1 Then WybierzFolder = .SelectedItems(1) & Application.PathSeparator
    End With
End Function

Function WybierzPlik() As String
    Dim f As Variant
    f = Application.GetOpenFilename("Pliki Excel (*.xlsx;*.xlsm),*.xlsx;*.xlsm")
    If VarType(f) <> vbBoolean Then WybierzPlik = f
End Function`},
{g:['Pliki i foldery','Files & folders'],t:['Wczytanie pliku CSV linia po linii','Read a CSV file line by line'],d:['Dzieli każdą linię średnikiem do nowego arkusza. Dla plików UTF-8 z polskimi znakami lepiej użyć Power Query.','Splits each line by semicolon into a new sheet. For UTF-8 files with special characters, Power Query is a better choice.'],c:
`Sub WczytajCSV()
    Dim plik As Variant, linia As String, pola() As String
    Dim nr As Integer, w As Long, ws As Worksheet

    plik = Application.GetOpenFilename("Pliki CSV (*.csv),*.csv")
    If VarType(plik) = vbBoolean Then Exit Sub

    Set ws = ThisWorkbook.Worksheets.Add
    nr = FreeFile
    Open plik For Input As #nr
    w = 1
    Do While Not EOF(nr)
        Line Input #nr, linia
        If Len(linia) > 0 Then
            pola = Split(linia, ";")
            ws.Cells(w, 1).Resize(1, UBound(pola) + 1).Value = pola
            w = w + 1
        End If
    Loop
    Close #nr
End Sub`},
{g:['Tabele i raporty','Tables & reports'],t:['Praca z tabelą Excela (ListObject)','Working with an Excel table (ListObject)'],d:['Dodaje wiersz na końcu tabeli tSprzedaz i odczytuje sumę kolumny po nazwie, a nie po literze.','Adds a row at the end of table tSprzedaz and reads a column total by name, not by letter.'],c:
`Sub PracaZTabela()
    Dim lo As ListObject, r As ListRow

    Set lo = ThisWorkbook.Worksheets("Dane").ListObjects("tSprzedaz")

    Set r = lo.ListRows.Add
    r.Range(1, lo.ListColumns("Data").Index).Value = Date
    r.Range(1, lo.ListColumns("Kwota").Index).Value = 1500

    MsgBox "Suma kwot: " & _
        Application.WorksheetFunction.Sum(lo.ListColumns("Kwota").DataBodyRange)
End Sub`},
{g:['Tabele i raporty','Tables & reports'],t:['Tabela przestawna z kodu','Create a pivot table in code'],d:['Tworzy nowy arkusz z tabelą przestawną: regiony w wierszach, miesiące w kolumnach, suma kwoty.','Creates a new sheet with a pivot table: regions in rows, months in columns, sum of amount.'],c:
`Sub UtworzPrzestawna()
    Dim src As Range, ws As Worksheet
    Dim pc As PivotCache, pt As PivotTable

    Set src = ThisWorkbook.Worksheets("Dane").Range("A1").CurrentRegion
    Set ws = ThisWorkbook.Worksheets.Add

    Set pc = ThisWorkbook.PivotCaches.Create( _
        SourceType:=xlDatabase, SourceData:=src)
    Set pt = pc.CreatePivotTable( _
        TableDestination:=ws.Range("A3"), TableName:="ptSprzedaz")

    With pt
        .PivotFields("Region").Orientation = xlRowField
        .PivotFields("Miesiąc").Orientation = xlColumnField
        .AddDataField .PivotFields("Kwota"), "Suma kwoty", xlSum
        .DataBodyRange.NumberFormat = "#,##0.00 ""zł"""
    End With
End Sub`},
{g:['Tabele i raporty','Tables & reports'],t:['Odświeżenie Power Query i tabel przestawnych','Refresh Power Query and pivot tables'],d:['Odświeża wszystkie zapytania, czeka na ich zakończenie, a potem odświeża tabele przestawne.','Refreshes all queries, waits for them to finish, then refreshes pivot tables.'],c:
`Sub OdswiezWszystko()
    Dim pc As PivotCache

    ThisWorkbook.RefreshAll
    Application.CalculateUntilAsyncQueriesDone

    For Each pc In ThisWorkbook.PivotCaches
        pc.Refresh
    Next pc

    MsgBox "Odświeżono o " & Format(Now, "hh:mm:ss")
End Sub`},
{g:['Integracje','Integrations'],t:['E-mail z Outlooka z załącznikiem','Outlook email with an attachment'],d:['Tworzy wiadomość w Outlooku z bieżącym plikiem w załączniku. .Display pokazuje ją do sprawdzenia, .Send wysyła od razu.','Creates an Outlook message with the current file attached. .Display shows it for review, .Send sends immediately.'],c:
`Sub WyslijMailOutlook()
    Dim ol As Object, mail As Object

    ThisWorkbook.Save                         ' załącznik = zapisana wersja
    Set ol = CreateObject("Outlook.Application")
    Set mail = ol.CreateItem(0)               ' 0 = wiadomość e-mail

    With mail
        .To = "odbiorca@example.com"
        .Subject = "Raport " & Format(Date, "yyyy-mm-dd")
        .Body = "Dzień dobry," & vbLf & "w załączniku raport." & vbLf
        .Attachments.Add ThisWorkbook.FullName
        .Display                              ' albo .Send
    End With
End Sub`},
{g:['Integracje','Integrations'],t:['Zapytanie SQL z VBA (ADO)','SQL query from VBA (ADO)'],d:['Łączy się z SQL Server, wykonuje zapytanie i wkleja wynik z nagłówkami do arkusza SQL. Wymaga sterownika MSOLEDBSQL.','Connects to SQL Server, runs a query and pastes the result with headers into sheet SQL. Requires the MSOLEDBSQL driver.'],c:
`Sub PobierzZSQL()
    Dim cn As Object, rs As Object, ws As Worksheet, i As Long

    Set ws = ThisWorkbook.Worksheets("SQL")
    Set cn = CreateObject("ADODB.Connection")
    cn.Open "Provider=MSOLEDBSQL;Server=NAZWA_SERWERA;Database=NAZWA_BAZY;" & _
            "Integrated Security=SSPI;"

    Set rs = cn.Execute( _
        "SELECT Region, SUM(Kwota) AS Suma FROM Sprzedaz GROUP BY Region")

    ws.Cells.Clear
    For i = 0 To rs.Fields.Count - 1
        ws.Cells(1, i + 1).Value = rs.Fields(i).Name
    Next i
    ws.Range("A2").CopyFromRecordset rs

    rs.Close
    cn.Close
End Sub`},
{g:['Integracje','Integrations'],t:['Skrypt SAP GUI: uruchomienie transakcji','SAP GUI scripting: run a transaction'],d:['Łączy się z otwartą sesją SAP i uruchamia transakcję FBL5N. Wymaga włączonego skryptowania w SAP GUI. Dalsze kroki najłatwiej nagrać rejestratorem skryptów SAP.','Attaches to an open SAP session and starts transaction FBL5N. Scripting must be enabled in SAP GUI. Record further steps with the SAP script recorder.'],c:
`Sub UruchomTransakcjeSAP()
    Dim SapGui As Object, app As Object
    Dim conn As Object, sess As Object

    On Error GoTo BrakSAP
    Set SapGui = GetObject("SAPGUI")
    Set app = SapGui.GetScriptingEngine
    Set conn = app.Children(0)          ' pierwsze połączenie
    Set sess = conn.Children(0)         ' pierwsza sesja
    On Error GoTo 0

    sess.findById("wnd[0]/tbar[0]/okcd").Text = "/nFBL5N"
    sess.findById("wnd[0]").sendVKey 0  ' Enter
    ' kolejne kroki: SAP GUI > Opcje > Skrypty > Nagrywanie
    Exit Sub

BrakSAP:
    MsgBox "Otwórz SAP GUI, zaloguj się i włącz skryptowanie.", vbExclamation
End Sub`},
{g:['Integracje','Integrations'],t:['Ochrona wszystkich arkuszy (makra dalej działają)','Protect all sheets (macros still work)'],d:['UserInterfaceOnly blokuje użytkownika, ale pozwala makrom zmieniać arkusz. Ustawienie znika po zamknięciu pliku, więc uruchamiaj je w Workbook_Open.','UserInterfaceOnly locks the user out but lets macros edit the sheet. It resets when the file closes, so run it in Workbook_Open.'],c:
`Sub ChronWszystkieArkusze()
    Const HASLO As String = "zmien_to_haslo"
    Dim ws As Worksheet
    For Each ws In ThisWorkbook.Worksheets
        ws.Protect Password:=HASLO, UserInterfaceOnly:=True, _
                   AllowFiltering:=True, AllowSorting:=True
    Next ws
End Sub`}
]}
};

/* ================= AZURE SQL I MICROSOFT FABRIC =================
   p = program (azure | fabric), dl = dialekt ustawiany w generatorze */
window.LIB.fabric = { basic: [
{g:['Azure SQL','Azure SQL'],p:'azure',dl:'azuresql',t:['Sprawdzenie połączenia i wersji','Check the connection and version'],d:['Pierwsze zapytanie po podłączeniu (SSMS, Azure Data Studio lub edytor zapytań w portalu Azure). EngineEdition = 5 oznacza Azure SQL Database.','A first query after connecting (SSMS, VS Code or the Azure portal query editor). EngineEdition = 5 means Azure SQL Database.'],c:
`SELECT
    DB_NAME()                          AS Baza,
    SUSER_SNAME()                      AS Uzytkownik,
    SERVERPROPERTY('EngineEdition')    AS Edycja,      -- 5 = Azure SQL Database
    DATABASEPROPERTYEX(DB_NAME(), 'ServiceObjective') AS Warstwa,
    @@VERSION                          AS Wersja;`},
{g:['Azure SQL','Azure SQL'],p:'azure',dl:'azuresql',t:['Użytkownik z Entra ID i uprawnienia','Entra ID user and permissions'],d:['Tworzy użytkownika z konta Microsoft Entra ID (dawniej Azure AD) i daje mu tylko odczyt. Uruchom w docelowej bazie, jako administrator Entra serwera.','Creates a user from a Microsoft Entra ID (formerly Azure AD) account with read-only access. Run it in the target database as the server\'s Entra admin.'],c:
`-- osoba
CREATE USER [analityk@example.com] FROM EXTERNAL PROVIDER;
ALTER ROLE db_datareader ADD MEMBER [analityk@example.com];

-- grupa Entra ID (wszyscy jej członkowie)
CREATE USER [Zespol-Raporty] FROM EXTERNAL PROVIDER;
ALTER ROLE db_datareader ADD MEMBER [Zespol-Raporty];

-- dostęp tylko do jednego schematu
GRANT SELECT ON SCHEMA::raport TO [Zespol-Raporty];`},
{g:['Azure SQL','Azure SQL'],p:'azure',dl:'azuresql',t:['Czas polski zamiast UTC','Local time instead of UTC'],d:['Azure SQL Database zawsze działa w UTC, więc GETDATE() zwraca czas UTC. AT TIME ZONE przelicza go na czas polski z uwzględnieniem czasu letniego.','Azure SQL Database always runs in UTC, so GETDATE() returns UTC. AT TIME ZONE converts it to local time, including daylight saving time.'],c:
`SELECT
    SYSUTCDATETIME() AS TerazUTC,
    SYSDATETIMEOFFSET() AT TIME ZONE 'Central European Standard Time' AS TerazPolska;

-- kolumna z UTC w tabeli -> czas polski
SELECT ZamowienieID,
       CAST(DataUTC AT TIME ZONE 'UTC'
            AT TIME ZONE 'Central European Standard Time' AS datetime2(0)) AS DataPL
FROM dbo.Zamowienia;`},
{g:['Azure SQL','Azure SQL'],p:'azure',dl:'azuresql',t:['Tabela z kluczem, domyślną wartością i indeksem','Table with a key, a default and an index'],d:['Typowa tabela faktów w Azure SQL: klucz IDENTITY, data załadunku ustawiana automatycznie i indeks pod filtrowanie po dacie.','A typical Azure SQL fact table: an IDENTITY key, an automatic load timestamp and an index for date filters.'],c:
`CREATE TABLE dbo.Sprzedaz (
    SprzedazID  bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_Sprzedaz PRIMARY KEY,
    Data        date          NOT NULL,
    KlientID    int           NOT NULL,
    Kwota       decimal(18,2) NOT NULL,
    Region      nvarchar(50)  NULL,
    Zaladowano  datetime2(0)  NOT NULL CONSTRAINT DF_Sprzedaz_Zal DEFAULT SYSUTCDATETIME()
);

CREATE INDEX IX_Sprzedaz_Data ON dbo.Sprzedaz (Data) INCLUDE (KlientID, Kwota);`},
{g:['Azure SQL','Azure SQL'],p:'azure',dl:'azuresql',t:['Reguła zapory dla adresu IP','Firewall rule for an IP address'],d:['Reguła na poziomie jednej bazy. Adres 203.0.113.10 to przykład: wpisz publiczny adres IP biura.','A database-level rule. 203.0.113.10 is an example: use your office\'s public IP address.'],c:
`-- dodaj lub zmień regułę
EXECUTE sp_set_database_firewall_rule
    @name = N'Biuro',
    @start_ip_address = '203.0.113.10',
    @end_ip_address   = '203.0.113.10';

-- lista reguł
SELECT name, start_ip_address, end_ip_address FROM sys.database_firewall_rules;

-- usunięcie
-- EXECUTE sp_delete_database_firewall_rule @name = N'Biuro';`},
{g:['Azure SQL','Azure SQL'],p:'azure',dl:'azuresql',t:['Obciążenie bazy w ostatniej godzinie','Database load in the last hour'],d:['sys.dm_db_resource_stats zapisuje co 15 sekund użycie CPU, odczytów i logu w procentach limitu warstwy. Wartości blisko 100% oznaczają, że warstwa jest za mała.','sys.dm_db_resource_stats records CPU, read and log usage every 15 seconds as a percentage of the tier limit. Values near 100% mean the tier is too small.'],c:
`SELECT
    end_time,
    avg_cpu_percent,
    avg_data_io_percent,
    avg_log_write_percent,
    avg_memory_usage_percent
FROM sys.dm_db_resource_stats
ORDER BY end_time DESC;`},
{g:['Fabric Warehouse','Fabric Warehouse'],p:'fabric',dl:'fabricwh',t:['Tabela w Fabric Warehouse','A table in Fabric Warehouse'],d:['Warehouse używa T-SQL z ograniczeniami: zamiast nvarchar jest varchar (UTF-8), datetime2 ma najwyżej 6 miejsc, a klucz główny nie jest wymuszany.','Warehouse uses T-SQL with limits: varchar (UTF-8) instead of nvarchar, datetime2 with at most 6 digits, and primary keys are not enforced.'],c:
`CREATE TABLE dbo.Sprzedaz (
    SprzedazID  bigint        NOT NULL,
    Data        date          NOT NULL,
    KlientID    int           NOT NULL,
    Kwota       decimal(18,2) NOT NULL,
    Region      varchar(50)   NULL,
    Zaladowano  datetime2(6)  NOT NULL
);

-- klucz główny tylko informacyjny (dla optymalizatora i Power BI)
ALTER TABLE dbo.Sprzedaz
    ADD CONSTRAINT PK_Sprzedaz PRIMARY KEY NONCLUSTERED (SprzedazID) NOT ENFORCED;`},
{g:['Fabric Warehouse','Fabric Warehouse'],p:'fabric',dl:'fabricwh',t:['Nowa tabela z wyniku zapytania (CTAS)','New table from a query (CTAS)'],d:['CREATE TABLE AS SELECT to najszybszy sposób na tabelę zagregowaną w Warehouse.','CREATE TABLE AS SELECT is the fastest way to build an aggregated table in Warehouse.'],c:
`CREATE TABLE dbo.SprzedazMiesieczna AS
SELECT
    YEAR(s.Data)  AS Rok,
    MONTH(s.Data) AS Miesiac,
    s.Region,
    SUM(s.Kwota)  AS Suma,
    COUNT(*)      AS Transakcje
FROM dbo.Sprzedaz AS s
GROUP BY YEAR(s.Data), MONTH(s.Data), s.Region;`},
{g:['Fabric Warehouse','Fabric Warehouse'],p:'fabric',dl:'fabricwh',t:['Zapytanie między Warehouse a Lakehouse','Query across Warehouse and Lakehouse'],d:['W jednym obszarze roboczym można łączyć tabele z różnych elementów nazwą trzyczęściową: element.schemat.tabela.','Within one workspace you can join tables from different items with a three-part name: item.schema.table.'],c:
`SELECT k.Region, SUM(s.Kwota) AS Suma
FROM MojLakehouse.dbo.sprzedaz AS s           -- tabela Delta z Lakehouse
JOIN MojWarehouse.dbo.Klienci  AS k           -- tabela z Warehouse
     ON k.KlientID = s.KlientID
GROUP BY k.Region
ORDER BY Suma DESC;`},
{g:['Fabric Warehouse','Fabric Warehouse'],p:'fabric',dl:'fabricwh',t:['Ładowanie plików: COPY INTO','Loading files: COPY INTO'],d:['Wczytuje pliki CSV lub Parquet z konta Azure Storage do tabeli Warehouse. Adres konta jest przykładowy, a dostęp idzie przez Twoje konto Entra ID lub klucz SAS.','Loads CSV or Parquet files from an Azure Storage account into a Warehouse table. The account URL is an example; access uses your Entra ID or a SAS key.'],c:
`COPY INTO dbo.Sprzedaz
FROM 'https://mojekonto.blob.core.windows.net/dane/sprzedaz/*.csv'
WITH (
    FILE_TYPE = 'CSV',
    FIRSTROW = 2,               -- pomiń nagłówek
    FIELDTERMINATOR = ';',
    ENCODING = 'UTF8'
);`},
{g:['Fabric Lakehouse (PySpark)','Fabric Lakehouse (PySpark)'],p:'fabric',dl:'sparksql',l:'PYSPARK',t:['Notebook: CSV z folderu Files do tabeli','Notebook: CSV from Files into a table'],d:['Wczytuje pliki CSV z sekcji Files dołączonego Lakehouse i zapisuje je jako tabelę Delta widoczną w Tables, w punkcie końcowym SQL i w Power BI.','Reads CSV files from the attached Lakehouse Files area and saves them as a Delta table visible in Tables, the SQL endpoint and Power BI.'],c:
`df = (
    spark.read
    .option("header", True)
    .option("sep", ";")
    .option("inferSchema", True)
    .csv("Files/import/*.csv")
)

display(df.limit(10))       # podgląd

df.write.mode("overwrite").format("delta").saveAsTable("sprzedaz")`},
{g:['Fabric Lakehouse (PySpark)','Fabric Lakehouse (PySpark)'],p:'fabric',dl:'sparksql',l:'PYSPARK',t:['Notebook: filtr, grupowanie i zapis wyniku','Notebook: filter, group and save the result'],d:['Podstawowe operacje PySpark na tabeli z Lakehouse. F to moduł funkcji (sum, count, year…).','Basic PySpark operations on a Lakehouse table. F is the functions module (sum, count, year…).'],c:
`from pyspark.sql import functions as F

df = spark.read.table("sprzedaz")

wynik = (
    df.filter(F.col("Data") >= "2026-01-01")
      .groupBy("Region", F.year("Data").alias("Rok"))
      .agg(
          F.sum("Kwota").alias("Suma"),
          F.countDistinct("KlientID").alias("Klienci")
      )
      .orderBy(F.desc("Suma"))
)

wynik.write.mode("overwrite").saveAsTable("sprzedaz_region")`},
{g:['Fabric Lakehouse (PySpark)','Fabric Lakehouse (PySpark)'],p:'fabric',dl:'sparksql',l:'SQL',t:['Spark SQL w komórce notebooka','Spark SQL in a notebook cell'],d:['Komórka zaczynająca się od %%sql wykonuje SQL na tabelach Lakehouse. Składnia Spark SQL: LIMIT zamiast TOP, date_format zamiast FORMAT.','A cell starting with %%sql runs SQL on Lakehouse tables. Spark SQL syntax: LIMIT instead of TOP, date_format instead of FORMAT.'],c:
`%%sql
SELECT
    date_format(Data, 'yyyy-MM') AS RokMiesiac,
    Region,
    SUM(Kwota)                   AS Suma
FROM sprzedaz
WHERE Data >= '2026-01-01'
GROUP BY date_format(Data, 'yyyy-MM'), Region
ORDER BY RokMiesiac, Suma DESC
LIMIT 100`},
{g:['KQL (Real-Time)','KQL (Real-Time)'],p:'fabric',l:'KQL',t:['KQL: filtr, suma i sortowanie','KQL: filter, sum and sort'],d:['Język zapytań do Eventhouse / bazy KQL w Fabric (Real-Time Intelligence). Kolejne kroki łączy się znakiem |.','The query language for Eventhouse / KQL databases in Fabric (Real-Time Intelligence). Steps are chained with |.'],c:
`Sprzedaz
| where Data > ago(30d)
| summarize Suma = sum(Kwota), Transakcje = count() by Region
| order by Suma desc`}
],

adv: [
{g:['Azure SQL','Azure SQL'],p:'azure',dl:'azuresql',t:['Tabela czasowa: historia zmian','Temporal table: change history'],d:['SQL zapisuje każdą poprzednią wersję wiersza w tabeli historii. FOR SYSTEM_TIME AS OF pokazuje dane z dowolnej chwili, np. cennik z końca czerwca.','SQL keeps every previous row version in a history table. FOR SYSTEM_TIME AS OF shows data at any point in time, e.g. the price list at the end of June.'],c:
`CREATE TABLE dbo.Cennik (
    ProduktID int           NOT NULL PRIMARY KEY,
    Cena      decimal(10,2) NOT NULL,
    WaznyOd   datetime2 GENERATED ALWAYS AS ROW START NOT NULL,
    WaznyDo   datetime2 GENERATED ALWAYS AS ROW END   NOT NULL,
    PERIOD FOR SYSTEM_TIME (WaznyOd, WaznyDo)
)
WITH (SYSTEM_VERSIONING = ON (HISTORY_TABLE = dbo.CennikHistoria));

-- stan na wybraną chwilę (czas UTC)
SELECT * FROM dbo.Cennik FOR SYSTEM_TIME AS OF '2026-06-30T23:59:59';

-- wszystkie wersje jednego produktu
SELECT * FROM dbo.Cennik FOR SYSTEM_TIME ALL WHERE ProduktID = 10 ORDER BY WaznyOd;`},
{g:['Azure SQL','Azure SQL'],p:'azure',dl:'azuresql',t:['JSON: odczyt i zwracanie','JSON: parsing and returning'],d:['OPENJSON zamienia JSON (np. z API lub Logic Apps) na wiersze. FOR JSON PATH robi odwrotnie.','OPENJSON turns JSON (e.g. from an API or Logic Apps) into rows. FOR JSON PATH does the reverse.'],c:
`DECLARE @json nvarchar(max) = N'[
  {"id": 1, "klient": "ABC", "kwota": 120.50},
  {"id": 2, "klient": "XYZ", "kwota": 80}
]';

SELECT *
FROM OPENJSON(@json)
WITH (
    ZamowienieID int           '$.id',
    Klient       nvarchar(50)  '$.klient',
    Kwota        decimal(10,2) '$.kwota'
);

SELECT TOP 5 KlientID, Nazwa, Region
FROM dbo.Klienci
FOR JSON PATH;`},
{g:['Azure SQL','Azure SQL'],p:'azure',dl:'azuresql',t:['Zabezpieczenia na poziomie wierszy (RLS)','Row-level security (RLS)'],d:['Każdy użytkownik widzi tylko regiony przypisane mu w tabeli UprawnieniaRegion. Działa też dla raportów Power BI łączących się z bazą. Uruchamiaj partiami (GO).','Each user sees only the regions assigned in table UprawnieniaRegion. Also applies to Power BI reports querying the database. Run in batches (GO).'],c:
`CREATE SCHEMA bezp;
GO
CREATE FUNCTION bezp.fn_Region (@Region nvarchar(50))
RETURNS TABLE
WITH SCHEMABINDING
AS
RETURN
    SELECT 1 AS Dostep
    FROM dbo.UprawnieniaRegion AS u
    WHERE u.Region = @Region
      AND u.Uzytkownik = USER_NAME();
GO
CREATE SECURITY POLICY bezp.FiltrRegionu
    ADD FILTER PREDICATE bezp.fn_Region(Region) ON dbo.Sprzedaz
    WITH (STATE = ON);`},
{g:['Azure SQL','Azure SQL'],p:'azure',dl:'azuresql',t:['Maskowanie danych osobowych','Dynamic data masking'],d:['Użytkownicy bez uprawnienia UNMASK widzą zamaskowany e-mail i telefon. Dane w tabeli się nie zmieniają.','Users without UNMASK see a masked email and phone number. The stored data does not change.'],c:
`ALTER TABLE dbo.Klienci
    ALTER COLUMN Email ADD MASKED WITH (FUNCTION = 'email()');

ALTER TABLE dbo.Klienci
    ALTER COLUMN Telefon ADD MASKED WITH (FUNCTION = 'partial(0,"XXX-XXX-",3)');

-- pełny wgląd dla wybranej osoby
GRANT UNMASK TO [kierownik@example.com];`},
{g:['Azure SQL','Azure SQL'],p:'azure',dl:'azuresql',t:['Najwolniejsze zapytania (Query Store)','Slowest queries (Query Store)'],d:['Query Store jest w Azure SQL włączony domyślnie. Zapytanie pokazuje 10 zapytań, które łącznie zajęły najwięcej czasu.','Query Store is on by default in Azure SQL. This lists the 10 queries with the highest total duration.'],c:
`SELECT TOP 10
    q.query_id,
    t.query_sql_text,
    SUM(s.count_executions)                            AS Wykonania,
    SUM(s.avg_duration * s.count_executions) / 1000.0  AS LacznyCzasMs,
    MAX(s.last_execution_time)                         AS Ostatnio
FROM sys.query_store_query          AS q
JOIN sys.query_store_query_text     AS t ON t.query_text_id = q.query_text_id
JOIN sys.query_store_plan           AS p ON p.query_id = q.query_id
JOIN sys.query_store_runtime_stats  AS s ON s.plan_id = p.plan_id
GROUP BY q.query_id, t.query_sql_text
ORDER BY LacznyCzasMs DESC;`},
{g:['Fabric Warehouse','Fabric Warehouse'],p:'fabric',dl:'fabricwh',t:['Upsert: aktualizacja i dopisanie nowych','Upsert: update and insert new rows'],d:['Synchronizuje tabelę z danymi ze schematu stg. Dwa kroki działają w każdej wersji Warehouse, także tam, gdzie MERGE nie jest jeszcze dostępne.','Syncs a table with data from the stg schema. The two-step pattern works in every Warehouse version, including where MERGE is not yet available.'],c:
`BEGIN TRANSACTION;

UPDATE t
SET    t.Nazwa  = s.Nazwa,
       t.Miasto = s.Miasto
FROM   dbo.Klienci AS t
JOIN   stg.Klienci AS s ON s.KlientID = t.KlientID
WHERE  t.Nazwa <> s.Nazwa OR t.Miasto <> s.Miasto;

INSERT INTO dbo.Klienci (KlientID, Nazwa, Miasto)
SELECT s.KlientID, s.Nazwa, s.Miasto
FROM   stg.Klienci AS s
WHERE  NOT EXISTS (SELECT 1 FROM dbo.Klienci AS t WHERE t.KlientID = s.KlientID);

COMMIT;`},
{g:['Fabric Warehouse','Fabric Warehouse'],p:'fabric',dl:'fabricwh',t:['Procedura ładowania przyrostowego','Incremental load procedure'],d:['Dopisuje tylko wiersze zmienione po ostatnim załadunku (znacznik czasu). Procedurę można uruchamiać z potoku Fabric (Pipeline).','Appends only rows changed since the last load (watermark). Run the procedure from a Fabric pipeline.'],c:
`CREATE PROCEDURE dbo.ZaladujSprzedazPrzyrostowo
AS
BEGIN
    DECLARE @ostatni datetime2(6) =
        (SELECT COALESCE(MAX(Zaladowano), '1900-01-01') FROM dbo.Sprzedaz);

    INSERT INTO dbo.Sprzedaz (SprzedazID, Data, KlientID, Kwota, Region, Zaladowano)
    SELECT s.SprzedazID, s.Data, s.KlientID, s.Kwota, s.Region, s.ZmienionoO
    FROM   MojLakehouse.dbo.sprzedaz_surowe AS s
    WHERE  s.ZmienionoO > @ostatni;
END;

-- EXEC dbo.ZaladujSprzedazPrzyrostowo;`},
{g:['Fabric Warehouse','Fabric Warehouse'],p:'fabric',dl:'fabricwh',t:['Podróż w czasie i klon tabeli','Time travel and table clone'],d:['Warehouse pamięta poprzednie stany tabel (domyślnie do 30 dni). Klon tworzy kopię bez kopiowania danych, np. przed ryzykowną zmianą.','Warehouse keeps previous table states (by default up to 30 days). A clone makes a copy without copying data, e.g. before a risky change.'],c:
`-- dane w stanie z wybranej chwili (UTC)
SELECT Region, SUM(Kwota) AS Suma
FROM dbo.Sprzedaz
GROUP BY Region
OPTION (FOR TIMESTAMP AS OF '2026-12-01T08:00:00.000');

-- kopia "zero-copy" przed zmianą
CREATE TABLE dbo.Sprzedaz_kopia AS CLONE OF dbo.Sprzedaz;`},
{g:['Fabric Warehouse','Fabric Warehouse'],p:'fabric',dl:'fabricwh',t:['Uprawnienia do kolumn i wierszy','Column and row permissions'],d:['Analityk widzi tylko wybrane kolumny tabeli Klienci. Dla wierszy działa ten sam mechanizm RLS co w Azure SQL (funkcja + SECURITY POLICY).','The analyst sees only selected columns of Klienci. For rows, the same RLS mechanism as in Azure SQL applies (function + SECURITY POLICY).'],c:
`-- tylko wybrane kolumny
GRANT SELECT ON dbo.Klienci (KlientID, Nazwa, Region) TO [analityk@example.com];

-- odebranie dostępu do całej tabeli
-- REVOKE SELECT ON dbo.Klienci FROM [analityk@example.com];`},
{g:['Fabric Lakehouse (PySpark)','Fabric Lakehouse (PySpark)'],p:'fabric',dl:'sparksql',l:'PYSPARK',t:['Upsert do tabeli Delta (MERGE)','Upsert into a Delta table (MERGE)'],d:['Aktualizuje istniejących klientów i dodaje nowych z tabeli pośredniej. To odpowiednik MERGE z SQL dla Lakehouse.','Updates existing customers and adds new ones from a staging table. The Lakehouse equivalent of SQL MERGE.'],c:
`from delta.tables import DeltaTable

nowe = spark.read.table("klienci_staging")
cel = DeltaTable.forName(spark, "klienci")

(
    cel.alias("t")
    .merge(nowe.alias("s"), "t.KlientID = s.KlientID")
    .whenMatchedUpdateAll()
    .whenNotMatchedInsertAll()
    .execute()
)`},
{g:['Fabric Lakehouse (PySpark)','Fabric Lakehouse (PySpark)'],p:'fabric',dl:'sparksql',l:'PYSPARK',t:['Tabela kalendarza w Lakehouse','Calendar table in a Lakehouse'],d:['Generuje wszystkie dni z zakresu i zapisuje tabelę dat do modelu semantycznego (Direct Lake) w Power BI.','Generates every day in a range and saves a date table for a Power BI semantic model (Direct Lake).'],c:
`from pyspark.sql import functions as F

kal = (
    spark.sql("""
        SELECT explode(sequence(to_date('2022-01-01'), to_date('2026-12-31'),
                                interval 1 day)) AS Data
    """)
    .withColumn("Rok", F.year("Data"))
    .withColumn("Miesiac", F.month("Data"))
    .withColumn("RokMiesiac", F.date_format("Data", "yyyy-MM"))
    .withColumn("Kwartal", F.concat(F.lit("Q"), F.quarter("Data")))
    .withColumn("DzienTygodnia", F.dayofweek("Data"))   # 1 = niedziela
)

kal.write.mode("overwrite").saveAsTable("kalendarz")`},
{g:['Fabric Lakehouse (PySpark)','Fabric Lakehouse (PySpark)'],p:'fabric',dl:'sparksql',l:'PYSPARK',t:['Partycjonowanie i konserwacja tabel Delta','Partitioning and Delta table maintenance'],d:['Partycja po roku przyspiesza filtry po dacie. OPTIMIZE scala małe pliki, a VACUUM usuwa stare wersje (tu starsze niż 7 dni).','Partitioning by year speeds up date filters. OPTIMIZE compacts small files and VACUUM removes old versions (here older than 7 days).'],c:
`from pyspark.sql import functions as F

df = spark.read.table("sprzedaz").withColumn("Rok", F.year("Data"))

(
    df.write.mode("overwrite")
      .partitionBy("Rok")
      .format("delta")
      .saveAsTable("sprzedaz_hist")
)

spark.sql("OPTIMIZE sprzedaz_hist")
spark.sql("VACUUM sprzedaz_hist RETAIN 168 HOURS")`},
{g:['Fabric Lakehouse (PySpark)','Fabric Lakehouse (PySpark)'],p:'fabric',dl:'sparksql',l:'PYSPARK',t:['Notebook z parametrami uruchamiany z potoku','Parameterised notebook run from a pipeline'],d:['Oznacz pierwszą komórkę jako komórkę parametrów. Potok nadpisze wartość data_od, a notebookutils zwróci wynik do potoku.','Mark the first cell as the parameter cell. The pipeline overrides data_od, and notebookutils returns a result to the pipeline.'],c:
`# --- komórka parametrów ---
data_od = "2026-01-01"

# --- kolejna komórka ---
from pyspark.sql import functions as F

df = spark.read.table("sprzedaz").filter(F.col("Data") >= F.lit(data_od))
liczba = df.count()

df.write.mode("append").saveAsTable("sprzedaz_archiwum")

notebookutils.notebook.exit(str(liczba))   # wartość widoczna w potoku`},
{g:['KQL (Real-Time)','KQL (Real-Time)'],p:'fabric',l:'KQL',t:['KQL: trend dzienny na wykresie','KQL: daily trend chart'],d:['bin() grupuje czas w przedziały, a render rysuje wykres w zestawie zapytań KQL.','bin() groups time into buckets and render draws a chart in the KQL queryset.'],c:
`Sprzedaz
| where Data between (datetime(2026-01-01) .. now())
| summarize Suma = sum(Kwota) by bin(Data, 1d), Region
| render timechart`},
{g:['KQL (Real-Time)','KQL (Real-Time)'],p:'fabric',l:'KQL',t:['KQL: złączenie i top 5','KQL: join and top 5'],d:['Łączy zamówienia z klientami i pokazuje 5 regionów o największej sprzedaży.','Joins orders with customers and shows the 5 regions with the highest sales.'],c:
`Zamowienia
| join kind=inner (Klienci | project KlientID, Region) on KlientID
| summarize Liczba = count(), Suma = sum(Kwota) by Region
| top 5 by Suma desc`}
]};
