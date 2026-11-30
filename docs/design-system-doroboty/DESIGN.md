# DESIGN.md: DoRoboty.ai, karta wkładu kandydata (P1)

> Wersja 0.1 · 2026-11-29 · status: **zaakceptowany przez Szymona 2026-11-29** („akceptuje design.md”)
> Wersja 1.1 · 2026-11-29 · uzupełnienia po kontroli kontrastu (§9) **zaakceptowane przez Szymona** („tak przyjmuje v1.1”). Przy konflikcie §9 ma pierwszeństwo przed §3–§7.
> Komponenty i implementacja: [components/design.md](components/design.md) (wejście dla agenta), [components/komponenty.md](components/komponenty.md) (dokumentacja v1; uzupełnienia tokenów [v1.1] opisane w §9).
> Kierunek wybrany przez Szymona: „A + karta Gem”. Uzasadnienie i porównanie: [moodboard](../discovery/2026-11-29-hr-tech-visual-research/moodboard.html), [studium kierunku](../discovery/2026-11-29-hr-tech-visual-research/direction-study.html).

Ten dokument nie opisuje istniejącej strony DoRoboty. DoRoboty to case fikcyjny i nie ma interfejsu do zmierzenia. Opisuje **nasz własny system** dla prototypu P1, złożony z wartości zmierzonych na stronach źródłowych. Każda wartość ma status:

| Status | Znaczenie |
| --- | --- |
| **Zmierzone** | Wartość computed style z zapisanego snapshotu (plik + selektor) |
| **Zaobserwowane** | Widoczne na zrzucie, bez dostępu do stylu (np. karta w obrazku) |
| **Wywnioskowane** | Wniosek z kilku obserwacji, opisany z podstawą |
| **Niezweryfikowane** | Nie zostało sprawdzone |
| **Propozycja** | Decyzja projektowa dla DoRoboty. Nie jest zatwierdzona, dopóki Szymon jej nie przyjmie |

## 1. Źródła i pokrycie

| Strona | URL | Rola w systemie | Dowody |
| --- | --- | --- | --- |
| Ashby, strona główna | https://www.ashbyhq.com/ | Baza: kolory, typografia, pole, przycisk, karta | [design-evidence/ashby-home/](design-evidence/ashby-home/manifest.json) |
| Gem, AI Application Review | https://www.gem.com/product/ai-app-review | Anatomia karty kandydata, chip etykiety | [design-evidence/gem-ai-app-review/](design-evidence/gem-ai-app-review/manifest.json) |
| Dover, Startup Jobs | https://www.dover.com/startup-jobs | Chipy czasu/statusu, karta listy, wiersz listy | [design-evidence/dover-startup-jobs/](design-evidence/dover-startup-jobs/manifest.json) |
| Lattice, Gem (Fraud), Ashby (AI), Mercor | zob. studium | Wzorce: tekst AI w tekście, flaga z dowodem, pasek wyniku | [evidence/manifest.json](../discovery/2026-11-29-hr-tech-visual-research/evidence/manifest.json) (zrzuty, bez snapshotów skilla) |

- **Data:** 2026-11-29. **Narzędzie:** skill `extract-design-md` (skrypty `extract-styles.js` i `capture-playwright.mjs`), uruchomiony lokalnie przez Playwright 1.65 na systemowym Chrome headless. Kopia skryptu przechwytującego została zmieniona w dwóch miejscach: `channel: 'chrome'` (brak pobranego Chromium) i kliknięcie „odrzuć cookies” przed pomiarem. Sam ekstraktor stylów jest bez zmian.
- **Viewporty:** 1440×900 i 390×844 CSS px, DPR 1. To szerokości próbkowania, nie progi responsywności.
- **Stany:** default (desktop, mobile), `:hover` i `:focus` przycisku nawigacji (Ashby, Dover, Gem), `:focus` + `:focus-visible` pola `#email` (Ashby). Walidator skilla: „Evidence references and token values are consistent” dla wszystkich trzech katalogów.
- **Ograniczenia:** tylko strony marketingowe, niezalogowany. Karty kandydatów Gem i szkic Lattice to obrazy/animacje, więc są **Zaobserwowane**, nie zmierzone. Snapshot obejmuje górny dokument (bez iframe, shadow DOM, pseudo-elementów) i do 400 elementów na stronę.

## 2. Charakter wizualny

- **Zaobserwowane:** Ashby ma jasne tło, grafitowy tekst w trzech odcieniach i jeden nasycony kolor (indygo) na przyciskach i aktywnym etapie ([zrzut](design-evidence/ashby-home/desktop-default.png)). Gem pokazuje kandydata jako kartę ze zdjęciem, imieniem, rolą i jednym sygnałem w prawym górnym rogu ([zrzut](design-evidence/gem-ai-app-review/mobile-default.png)). Dover używa małych, wypełnionych chipów dla czasu i statusu ([zrzut](../discovery/2026-11-29-hr-tech-visual-research/evidence/crops/dover-job-list.jpg)).
- **Propozycja (teza DoRoboty):** spokojne narzędzie do czytania tekstu. Kolor ma trzy znaczenia: **działaj** (indygo), **napisał kandydat** (zieleń), **dopisał asystent** (róż). Do tego **flaga z dowodem** (bursztyn). Żaden kolor nie pełni dwóch ról.

## 3. Wartości stylu

### 3.1 Kolory

| Token DoRoboty (propozycja) | Wartość | Status | Dowód |
| --- | --- | --- | --- |
| `--dr-bg` tło strony | `rgb(252, 252, 254)` #FCFCFE | Zmierzone | [ashby desktop](design-evidence/ashby-home/desktop-default.json), `pageSurface` body, backgroundColor |
| `--dr-surface` karta | `rgb(255, 255, 255)` | Zmierzone | ashby desktop, `#email` (e57), backgroundColor; `#ashby-modules-carousel` (e129), backgroundColor |
| `--dr-ink` tekst mocny (imię, nagłówek) | `rgb(20, 20, 21)` #141415 | Zmierzone | ashby desktop, h1 (e50), color |
| `--dr-ink-2` tekst główny | `rgb(55, 55, 57)` #373739 | Zmierzone | ashby desktop, `#email` (e57) i `#radix-\:R1mmhm\:-trigger-Products > h2` (e12), color |
| `--dr-muted` tekst drugi (rola, opis) | `rgb(113, 112, 117)` #717075 | Zmierzone | ashby desktop, hero p (e53), color; także `pageSurface` color |
| `--dr-subtle` etykiety | `rgb(156, 156, 160)` #9C9CA0 | Zmierzone | ashby desktop, eyebrow h2 „1–100” (e168), color |
| `--dr-line` linie podziału | `rgb(238, 237, 239)` #EEEDEF | Zmierzone | ashby desktop, `#__next > div:nth-of-type(3) > section` (e273), borderTopColor |
| `--dr-line-strong` obrys pola | `rgb(219, 219, 220)` #DBDBDC | Zmierzone | ashby desktop, `#email` (e57), borderTopColor |
| `--dr-action` akcja | `rgb(71, 59, 206)` #473BCE | Zmierzone (jako koniec gradientu) | ashby desktop, hero form button (e58), backgroundImage `linear-gradient(rgb(104, 87, 219), rgb(71, 59, 206))` |
| `--dr-action-soft` tło akcji drugorzędnej / bloku pytań | `rgb(243, 242, 255)` #F3F2FF | Zmierzone (prosty pomiar, nie snapshot skilla) | [evidence/manifest.json](../discovery/2026-11-29-hr-tech-visual-research/evidence/manifest.json), `styles.ashby-pricing.buttons[0]` „Get in Touch”, background-color |
| `--dr-focus` pierścień focus | `rgb(225, 222, 252)` #E1DEFC, 3px | Zmierzone | [ashby focus](design-evidence/ashby-home/desktop-focus-field.json), `#email` (e115), boxShadow `rgb(225, 222, 252) 0px 0px 0px 3px`, borderTopColor `rgb(71, 59, 206)` |
| `--dr-own` tekst chipu „napisał sam” | `rgb(38, 122, 98)` #267A62 | Zmierzone, rola = propozycja | [dover desktop](design-evidence/dover-startup-jobs/desktop-default.json), chip „Posted 1 hour ago” (e220), color |
| `--dr-own-soft` tło chipu „napisał sam” | `rgba(59, 163, 132, 0.12)` | Zmierzone, rola = propozycja | dover desktop, e220, backgroundColor |
| `--dr-own-bar` segment paska | `rgb(59, 163, 132)` #3BA384 | Zmierzone, rola = propozycja | dover desktop, chip „New today” (e214), backgroundColor |
| `--dr-assist` tekst dopisany przez asystenta | `rgb(59, 12, 47)` #3B0C2F | Zmierzone, rola = propozycja | ashby desktop, tag `p:nth-of-type(4)` (e251), color |
| `--dr-assist-soft` podświetlenie tekstu asystenta | `rgb(252, 232, 248)` #FCE8F8 | Zmierzone, rola = propozycja | ashby desktop, e251, backgroundColor |
| `--dr-assist-bar` segment paska | #D96BC0 | Propozycja | Brak źródła. Dobrany tak, by różowy segment był widoczny obok #3BA384 |
| `--dr-flag` / `--dr-flag-soft` / `--dr-flag-edge` | #7A5410 / #FFF4D6 / #E0A82E | Propozycja | Mechanizm z Ashby „Guideline Warning” (żółta ikona) i Gem „High-risk”, zob. [crop](../discovery/2026-11-29-hr-tech-visual-research/evidence/crops/ashby-guideline-warning.jpg). Wartości moje, kontrast niezweryfikowany |

Funkcje kolorów DoRoboty to propozycje oparte na znaczeniu, nie na częstości występowania w źródłach. Na przykład zieleń Dover pełni u nich rolę akcji, a u nas oznacza „napisał kandydat”.

### 3.2 Typografia

Ashby renderuje stos `TTNormsPro, -apple-system, "system-ui", "Segoe UI", Roboto, …` (zmierzony stos CSS, plik fontu niezweryfikowany). TT Norms Pro to font komercyjny. **Propozycja:** `Inter, -apple-system, "Segoe UI", Roboto, sans-serif`. Inter jest darmowy i ma polskie znaki. Skalę bierzemy z Ashby, a rozmiary zmniejszamy do skali narzędzia.

| Rola | Źródło (Zmierzone, Ashby desktop) | DoRoboty (Propozycja) |
| --- | --- | --- |
| Nagłówek strony | h1 (e50): 72px / 575 / 79.2px / letter-spacing −2.88px | 28px / 600 / 34px / −0.02em (tylko ekran listy, nie karta) |
| Nagłówek sekcji | h2 (e160): 44px / 575 / 48.4px / −1.1px; h2 (e132): 36px / 575 / 45px / −0.9px | 20px / 600 / 26px / −0.01em |
| Imię kandydata | h2 karty (e166): 20px / 500 / 25px / −0.5px | 18px / 600 / 24px / −0.01em |
| Tekst odpowiedzi | p (e178): 16px / 400 / 24px / −0.128px | 15px / 400 / 24px |
| Tekst drugi (rola) | p hero (e53): 20px / 400 / 30px / −0.16px, kolor #717075 | 14px / 400 / 20px, `--dr-muted` |
| Etykieta sekcji (wersaliki) | h2 eyebrow (e168): 14px / 500 / 17.5px / +0.84px, #9C9CA0 | 12px / 600 / 16px / +0.06em, wersaliki, `--dr-subtle` |
| Chip | Dover e220: 11.2px / 600 / 16.8px | 12px / 600 / 16px |

**Zmierzone (mobile 390):** Ashby h1 45.5px / 575 / 50.05px / −1.82px ([mobile](design-evidence/ashby-home/mobile-default.json), e28). Skala nagłówków maleje na wąskim ekranie. Progu nie ustalono.

### 3.3 Promienie, obramowania, cienie

| Token | Wartość | Status | Dowód |
| --- | --- | --- | --- |
| `--dr-r-ctl` przyciski, pola, tagi | 6px | Zmierzone | ashby desktop, `#email` (e57), hero button (e58), tag (e251), borderTopLeftRadius |
| `--dr-r-card` karta | 16px | Zmierzone | ashby desktop, `#ashby-modules-carousel` (e129) |
| `--dr-r-pill` chipy | 999px | Zmierzone | dover desktop, e220; ashby pigułka eyebrow (e42) 9999px |
| `--dr-shadow` karta | `rgba(20, 20, 21, 0.18) 0px 0px 1px 0px, rgba(20, 20, 21, 0.3) 0px 2px 3px -2px` | Zmierzone | ashby desktop, e129 i e42, boxShadow |
| `--dr-shadow-field` pole | `rgba(20, 20, 21, 0.1) 0px 1px 2px 0px inset` | Zmierzone | ashby desktop, `#email` (e57) |
| Obrys pola | 1px `--dr-line-strong` | Zmierzone | ashby desktop, `#email`, borderTopWidth/Color |
| Promienie 8 / 12px (Dover), 1px (Gem) | — | Zmierzone, **odrzucone** | dover e221 (8px), e169 (12px); gem e62 (1px). Jeden system promieni zamiast trzech |

### 3.4 Odstępy

**Zmierzone:** najczęstsze wartości odstępów na Ashby to 4, 8, 16, 12, 24, 64, 72, 32px (`tokens.spacing` w ashby desktop). Skill nie pozwala wyprowadzać z tego jednostki bazowej.
**Propozycja:** skala 4 / 8 / 12 / 16 / 20 / 24 / 32px. Padding karty 20px 24px, odstęp sekcji w karcie 14–18px, wiersz listy 12px 18px.

### 3.5 Ruch

**Zmierzone:** przyciski Ashby mają `transition-property: transform`, `0.15s` (e58, e36). Gem: `box-shadow 0.18s` (e62). Efektu hover nie zmierzono na tych przyciskach, więc wartość jest tylko konfiguracją.
**Propozycja:** 150ms na zmianę tła/cienia. Bez animacji wejścia karty. Przy `prefers-reduced-motion: reduce` bez przejść (zapytanie jest zadeklarowane w CSS Ashby i Gem, działania nie sprawdzano).

## 4. Komponenty (propozycja)

Makieta wszystkich komponentów, zbudowana z tych tokenów: [direction-study.html#makieta](../discovery/2026-11-29-hr-tech-visual-research/direction-study.html#makieta).

### 4.1 Karta wkładu kandydata

Anatomia z Gem (**Zaobserwowane**, [crop](../discovery/2026-11-29-hr-tech-visual-research/evidence/crops/gem-candidate-cards.jpg)): zdjęcie, imię, rola, chip faktu, sygnał w prawym górnym rogu, podświetlone zdanie uzasadnienia. Zmiany DoRoboty (**Propozycja**):

| Strefa | Zawartość | Styl |
| --- | --- | --- |
| Lewa | Inicjały w kole 44px (bez zdjęć w MVP) | tło `--dr-line`, 15px / 600, `--dr-ink-2` |
| Środek | Imię → „Aplikuje na: {stanowisko} · {kategoria}” → maks. 3 chipy | 18/600 `--dr-ink`; 14/400 `--dr-muted`; chipy 12/600 |
| Prawy górny róg | Etykieta „Tekst napisany samodzielnie”, pasek 6px (zieleń + róż), „38% sam · 62% asystent” | Pasek `--dr-own-bar` / `--dr-assist-bar` na `--dr-line`, liczba 12px. **Bez dużego procentu w badge’u** |
| Treść | Etykieta pytania (wersaliki) + odpowiedź kandydata, fragmenty dopisane przez asystenta podświetlone | `<mark>` tło `--dr-assist-soft`, tekst `--dr-assist`, promień 3px. Własny tekst bez podświetlenia |
| Legenda | „bez podświetlenia: napisane przez kandydata” · „dopisane przez asystenta” | 12px `--dr-muted` |
| Flaga | Blok „Dlaczego flaga:” z cytatem dopisanego zdania | lewa krawędź 3px `--dr-flag-edge`, tło `--dr-flag-soft`, tekst `--dr-flag`, 13.5/20 |
| Pytania | „O co zapytać na rozmowie”, 1–3 pytania | tło `--dr-action-soft`, promień 10px, etykieta w kolorze `--dr-action` |
| Akcje | „Zaproś na rozmowę” (główna), „Zadaj pytanie”, „Odrzuć” | wysokość 38px, promień 6px, 14/600; główna `--dr-action` z białym tekstem, pozostałe białe z obrysem `--dr-line-strong` |

Powierzchnia: `--dr-surface`, `--dr-r-card`, `--dr-shadow`, bez obramowania.

### 4.2 Chipy

| Wariant | Tło / tekst | Źródło |
| --- | --- | --- |
| Neutralny (czas, kategoria): „czeka 6 dni”, „Build” | #F3F2F4 / `--dr-ink-2` | Propozycja. Ashby ma tło #F3F2F4 na przycisku testimoniali (e200), rola inna |
| Flaga: „Zakres poszerzony przez asystenta” | `--dr-flag-soft` / `--dr-flag` | Propozycja |
| Wkład własny (opcjonalny) | `--dr-own-soft` / `--dr-own` | Zmierzone na Dover e220 |

Wymiary: padding 2px 8px, promień 999px, 12px / 600 / 16px. Wartości Dover e220 to 2px 8px i 11.2px / 600 (Zmierzone).

### 4.3 Przycisk

- **Zmierzone (Ashby e58):** tło `linear-gradient(rgb(104, 87, 219), rgb(71, 59, 206))`, tekst `rgb(252, 252, 254)`, 20px / 500, promień 6px, padding 1px 24px, cień `rgba(20, 20, 21, 0.16) 0px 0px 0px 1px inset, rgba(255, 255, 255, 0.2) 0px 1px 2px 0px inset`.
- **Propozycja:** płaskie `--dr-action` zamiast gradientu (mały przycisk w karcie), 14px / 600, wysokość 38px, padding 8px 14px.
- **Focus (Propozycja na podstawie zmierzonego focus pola Ashby):** obrys `--dr-action` i `box-shadow: 0 0 0 3px var(--dr-focus)`.
- **Hover, active, disabled:** niezweryfikowane. Na przyciskach CTA żadnego źródła nie mierzono hover. Do ustalenia przy budowie prototypu.

### 4.4 Pole tekstowe

**Zmierzone (Ashby `#email`):** tło białe, obrys 1px `rgb(219, 219, 220)`, promień 6px, padding 1px 12px, 16px / 400, kolor `rgb(55, 55, 57)`, cień `rgba(20, 20, 21, 0.1) 0px 1px 2px 0px inset`. **Focus (Zmierzone, `:focus-visible` potwierdzony):** obrys `rgb(71, 59, 206)`, cień `rgb(225, 222, 252) 0px 0px 0px 3px`. Stan błędu niezweryfikowany.

### 4.5 Wiersz listy aplikacji

**Zaobserwowane (Gem, [crop](../discovery/2026-11-29-hr-tech-visual-research/evidence/crops/gem-list-bulk.jpg)):** imię, „Applied N days ago”, wynik, checkbox, pasek akcji zbiorczych „4 selected · Reject · Advance”. **Zmierzone (Dover e185):** wiersz z linią 1px `rgb(232, 232, 232)`, padding 10px 0.
**Propozycja:** siatka `checkbox 20px | inicjały 36px | imię + rola/czas | pasek wkładu 150px | ikona flagi 20px`, padding 12px 18px, linia `--dr-line`. Pasek akcji zbiorczych nie wchodzi do MVP.

## 5. Responsywność

- **Zmierzone:** wszystkie trzy źródła na 390px układają treść w jednej kolumnie i zmniejszają nagłówek: Ashby h1 72 → 45.5px, Gem 64 → 52.2px, Dover 40.8 → 29.6px (mobile-default.json, h1).
- **Zadeklarowane w CSS (nie sprawdzone jako zachowanie):** Ashby m.in. `(max-width: 640px)`, `(min-width: 827px)`; Gem `(max-width: 56rem)`; Dover `(width <= 720px)`, `(width <= 420px)`.
- **Propozycja:** poniżej ok. 640px blok udziału w karcie przechodzi pod imię na pełną szerokość, przyciski się zawijają, a wiersz listy chowa inicjały. Sprawdzone tylko na makiecie przy 390px, nie na prototypie.
- **Ciemny motyw:** nie zbadany. Nie projektujemy go w MVP.

## 6. Zasoby marki

DoRoboty nie ma logotypu w materiałach case’u. Nie używamy logotypów ani zrzutów źródeł w interfejsie. Ikony: brak decyzji. Flaga w makiecie to znak „!” w kole 20px.

## 7. Zasady implementacji

1. Indygo (`--dr-action`) tylko na elementach, które coś robią. Nigdy na tekście ani na podświetleniu.
2. Róż (`--dr-assist-*`) tylko dla tekstu dopisanego przez asystenta. Zieleń (`--dr-own-*`) dla wkładu kandydata w karcie wkładu, a poza nią jako kolor sukcesu (`--dr-success`, zmiana z v1.1).
3. Każda flaga pokazuje dowód (cytat) w tej samej karcie.
4. Udział wkładu pokazujemy paskiem. Liczba jest mała i drugoplanowa. Nie sortujemy i nie rankujemy kandydatów po pasku.
5. Promienie tylko 6 / 16 / 999px (wyjątek: blok pytań 10px, podświetlenie 3px).
6. Nie dodajemy stanów, kolorów ani komponentów spoza tego dokumentu bez decyzji.

## 8. Luki

- Hover i active na przyciskach głównych: niezmierzone w żadnym źródle.
- Stany disabled, błąd, sukces, ładowanie: nie zaobserwowane.
- Kontrast `--dr-muted` (#717075) i `--dr-subtle` (#9C9CA0) przy 12px na #FCFCFE oraz kolorów flagi i paska: nie sprawdzony narzędziem.
- Font Inter to zamiennik. Nie porównywano go wizualnie z TT Norms Pro.
- Karty Gem i szkic Lattice: tylko z obrazów, bez wartości CSS.
- Czy rekruter czyta pasek jako „ile własnej pracy”, a nie „jak dobry kandydat”: do sprawdzenia (E2/E4).

**Następne pomiary, które zamknęłyby luki:** hover/active CTA Ashby (wymaga najechania na `form > button`), kontrast tokenów tekstu w narzędziu WCAG, porównanie Inter vs TT Norms Pro na tej samej makiecie.

## 9. Uzupełnienia v1.1 (zaakceptowane 2026-11-29)

Podstawa: kontrast policzony wzorem WCAG 2.2 z wartości tokenów (szczegóły: [components/komponenty.md §0](components/komponenty.md#0-wspólne-zasady-i-uzupełnienia-tokenów-v11)). Status wszystkich wartości: **Propozycja przyjęta przez Szymona**, nie pomiar źródła.

| Zmiana | Wartość | Powód |
| --- | --- | --- |
| `--dr-subtle` #9C9CA0 tylko dla tekstu wyłączonego i dekoracji | — | 2.67:1, za mało dla tekstu (1.4.3) |
| Etykiety wersalikami (`.dr-label`) w `--dr-muted` zamiast `--dr-subtle` | #717075 | 4.79:1 na #FCFCFE |
| Nowy `--dr-border-input`: obrys pól, checkboxów, radio, filtrów | #8A898F | 3.38:1 (1.4.11); `--dr-line-strong` 1.38:1 zostaje dla podziałów i kart |
| Focus: obrys 2px `--dr-action` + pierścień `--dr-focus` jako tło | 2px #473BCE + 0 0 0 5px #E1DEFC | sam pierścień ma 1.31:1 (2.4.7) |
| `--dr-surface-sunken`: tło chipów neutralnych, hover | #F3F2F4 | z Ashby e200 |
| `--dr-action-hover` / `--dr-action-active` | #3A2FB0 / #2F2690 | stany przycisku, w S01 niezweryfikowane |
| `--dr-danger` / `-soft` / `-edge` | #B42318 / #FEF3F2 / #F04438 | błąd i akcje nieodwracalne; 6.57:1 |
| `--dr-success` = `--dr-own`, `--dr-success-soft` = `--dr-own-soft` | #267A62 | sukces bez czwartego koloru znaczeniowego |
| `--dr-info` = `--dr-action`, `--dr-info-soft` = `--dr-action-soft` | #473BCE / #F3F2FF | komunikaty informacyjne |
| `--dr-shadow-overlay`: dialog, toast, pasek akcji | `rgba(20,20,21,.18) 0 0 1px 0, rgba(14,14,40,.2) 0 12px 36px -8px` | warstwy nad treścią |
| Promień 10px | bloki komunikatów, logo firm, segment | obok 6 / 16 / 999px |

Implementacja: `components/doroboty.css` (tokeny oznaczone [v1.1]). Kopia landingu `code/doroboty-lp-ds` już używa `--input: #8a898f` i focusu z obrysem.
