# DoRoboty.ai: dokumentacja komponentów · v1

- **Materiały źródłowe:** S01 `../DESIGN.md` (v0.1, zaakceptowany przez Szymona 2026-11-29). S02 makieta karty i listy w `../../discovery/2026-11-29-hr-tech-visual-research/direction-study.html#makieta`. S03 wycinki wzorców w `../../discovery/2026-11-29-hr-tech-visual-research/evidence/crops/`. Analiza: 2026-11-29.
- **Pokrycie:** S01 opisuje 5 rodzin: karta wkładu, chip, przycisk, pole, wiersz listy. Ta dokumentacja dodaje 12 brakujących rodzin potrzebnych do zbudowania panelu pracodawcy i strony kandydata. Razem jest 17 rodzin. To nie jest inwentaryzacja istniejącego produktu, bo DoRoboty jest case’em bez interfejsu.
- **Status:** v1. Fundament (tokeny S01) i uzupełnienia [v1.1] z §0, w tym zieleń jako sukces, zaakceptowane przez Szymona 2026-11-29 („tak przyjmuje v1.1”). Nowe rodziny komponentów są nadal rekomendacjami do oceny w użyciu.
- **Implementacja:** `doroboty.css`, `doroboty.js`, przykłady w `examples/komponenty.html` (wszystkie stany) i `examples/panel-pracodawcy.html` (złożony widok). Wejście dla agenta: `design.md`.

**Legenda:** **Potwierdzone (S01)** = zapisane w zaakceptowanym DESIGN.md. **Rekomendacja** = moja propozycja. **Do potwierdzenia** = brak danych lub decyzji. **Do testu we wdrożeniu** = wymaga działającego produktu i ludzi (czytnik ekranu, klawiatura, rekruterzy).

## Indeks

| Rodzina | Przeznaczenie | Status | Karta |
| --- | --- | --- | --- |
| Przycisk | Wywołanie akcji | S01 + stany rekomendowane | [§1](#1-przycisk) |
| Pole tekstowe, lista wyboru, obszar tekstu, wyszukiwarka | Wprowadzanie danych | S01 (pole) + rekomendacja | [§2](#2-pola-formularza) |
| Checkbox, radio, przełącznik | Wybór opcji | Rekomendacja | [§3](#3-checkbox-radio-przełącznik) |
| Chip, filtr, segment, licznik | Etykieta stanu, filtrowanie | S01 (chip) + rekomendacja | [§4](#4-chip-filtr-segment-licznik) |
| Awatar | Identyfikacja osoby lub firmy | S01 (inicjały) | [§5](#5-awatar) |
| Nawigacja aplikacji, okruszki | Orientacja i przejścia | Rekomendacja | [§6](#6-nawigacja-aplikacji-i-okruszki) |
| Zakładki | Przełączanie widoków jednego obiektu | Rekomendacja | [§7](#7-zakładki) |
| Karta (bazowa, ogłoszenia, pakietu, kafelek liczby, wkładu) | Zgrupowany obiekt | S01 (karta wkładu) + rekomendacja | [§8](#8-karty) |
| Lista z zaznaczaniem, pasek akcji zbiorczych | Przegląd wielu obiektów | S01 (wiersz) + rekomendacja | [§9](#9-lista-i-pasek-akcji-zbiorczych) |
| Tabela danych | Porównanie liczb | Rekomendacja | [§10](#10-tabela-danych) |
| Komunikat | Informacja, ostrzeżenie, sukces, błąd | Rekomendacja (mechanizm flagi z S01) | [§11](#11-komunikat) |
| Dialog | Potwierdzenie ryzykownej akcji | Rekomendacja | [§12](#12-dialog) |
| Toast | Krótka informacja zwrotna z cofnięciem | Rekomendacja | [§13](#13-toast) |
| Stan pusty, szkielet ładowania, pasek postępu | Brak danych, oczekiwanie, wykorzystanie | Rekomendacja | [§14](#14-stan-pusty-szkielet-pasek-postępu) |
| Paginacja | Długie listy | Rekomendacja | [§15](#15-paginacja) |

## 0. Wspólne zasady i uzupełnienia tokenów [v1.1]

Kontrast policzyłem wzorem WCAG 2.2 na wartościach tokenów, nie na zrzutach. Wyniki: `--dr-ink` 17.97:1, `--dr-ink-2` 11.59:1, `--dr-muted` 4.79:1 (na #FCFCFE), biały na `--dr-action` 7.54:1, `--dr-flag` na `--dr-flag-soft` 6.18:1, `--dr-own` na tle chipu 4.60:1, `--dr-assist` na `--dr-assist-soft` 14.10:1.

Trzy wartości z S01 nie spełniają WCAG w roli, jaką im nadał S01. Nie zmieniam ich, tylko dodaję tokeny i zawężam użycie (**zaakceptowane 2026-11-29**, zapisane w DESIGN.md §9):

| Problem | Wynik | Kryterium | Rekomendacja |
| --- | --- | --- | --- |
| `--dr-subtle` #9C9CA0 jako tekst etykiet 12px | 2.67:1 | 1.4.3 Kontrast (minimum), AA, 4.5:1 | Etykiety mają `--dr-muted`. `--dr-subtle` tylko dla tekstu wyłączonego (wyjątek w 1.4.3) i dekoracji |
| `--dr-line-strong` #DBDBDC jako jedyna granica pola | 1.38:1 | 1.4.11 Kontrast elementów nietekstowych, AA, 3:1 | Nowy `--dr-border-input` #8A898F, 3.38:1, dla pól, checkboxów, filtrów |
| Pierścień `--dr-focus` #E1DEFC jako jedyny sygnał focusu | 1.31:1 | 2.4.7 Widoczny fokus (AA), 2.4.13 Wygląd fokusu (AAA) | Focus = obrys 2px `--dr-action` (7.54:1) + pierścień `--dr-focus` jako tło |

Inne nowe tokeny [v1.1]: `--dr-surface-sunken` #F3F2F4 (z Ashby e200), `--dr-action-hover` #3A2FB0, `--dr-action-active` #2F2690, `--dr-danger` #B42318 (6.57:1) / `--dr-danger-soft` #FEF3F2 / `--dr-danger-edge` #F04438, `--dr-success` = `--dr-own`, `--dr-info` = `--dr-action`, `--dr-shadow-overlay`.

**Zieleń (zaakceptowane 2026-11-29):** ta sama zieleń oznacza „napisał kandydat” w karcie wkładu i sukces poza nią („Aktywne”, „Opublikowano”). Nie dodajemy czwartego koloru znaczeniowego.

**Zasady wspólne (Rekomendacja):** jedna główna akcja na widok. Indygo tylko dla akcji, zaznaczenia i bieżącej pozycji. Informacja nigdy nie jest przekazywana samym kolorem (1.4.1): chip ma tekst, flaga ma ikonę „!” i tekst. Liczby mają cyfry tabelaryczne. Promienie: 6 / 10 / 16 / 999px. Teksty po polsku, bez wersalików w treści (wersaliki tylko w `.dr-label`). Cel dotykowy kontrolek to 32–38px wysokości. Kryterium 2.5.8 (AA, 24×24px) jest spełnione. Rekomendacja 44px dla mobile jest Do potwierdzenia.

Źródła standardów: [WCAG 2.2 Quick Reference](https://www.w3.org/WAI/WCAG22/quickref/), [WAI-ARIA APG Patterns](https://www.w3.org/WAI/ARIA/apg/patterns/).

---

## 1. Przycisk

**Przeznaczenie i wybór.** Wywołuje akcję na stronie: zapis, publikację, zaproszenie. Do przejścia na inną stronę służy link (`<a>`), choćby wyglądał jak przycisk. Na widok przypada jeden przycisk główny. Ryzykowny wariant (danger) dla akcji nieodwracalnych zawsze idzie z dialogiem (§12).

**Anatomia.**

| Część | Wymagana | Źródło | Zmienne / status |
| --- | --- | --- | --- |
| Kontener | tak | S01 §4.3 | wysokość 38 / 32px, promień 6px. Potwierdzone (S01) |
| Etykieta | tak, poza ikonowym | S01 | czasownik w bezokoliczniku lub trybie rozkazującym, np. „Opublikuj ogłoszenie” |
| Ikona / wskaźnik ładowania | opcjonalna | Rekomendacja | ładowanie: `aria-busy="true"` dodaje kółko |

**Warianty i stany.**

| Oś | Wartość | Kiedy użyć | Status |
| --- | --- | --- | --- |
| Hierarchia | primary | Główna akcja widoku | Potwierdzone (S01) |
| | secondary | Pozostałe akcje | Potwierdzone (S01) |
| | ghost | Akcja w treści, w wierszu tabeli | Rekomendacja |
| | danger | Zakończ, usuń, odrzuć wielu | Rekomendacja |
| Rozmiar | domyślny 38px / `--sm` 32px / `--icon` 38×38 | sm w tabelach, listach, nawigacji | 38px: S01; reszta: Rekomendacja |
| Stan | hover, active, focus-visible, disabled, busy | zawsze | S01: „hover, active, disabled niezweryfikowane”. Wartości to Rekomendacja |

**Właściwości (model dla designerów, Rekomendacja):** `variant` (primary | secondary | ghost | danger), `size` (md | sm), `iconOnly` (bool, wymaga `aria-label`), `block` (bool), `disabled` (bool), `busy` (bool).

**Tokeny.** primary: tło `--dr-action` → hover `--dr-action-hover` → active `--dr-action-active`, tekst #FFF. secondary: tło `--dr-surface`, obrys `--dr-line-strong`, hover `--dr-surface-sunken`. danger: tekst `--dr-danger`, hover tło `--dr-danger-soft`. disabled: tło `--dr-surface-sunken`, tekst `--dr-subtle`.

**Wymiary.** Padding poziomy 14px (sm 10px), odstęp ikona–tekst 8px, odstęp między przyciskami 8px. **Typografia:** Inter 14px / 600 / 20px (sm 13px), `white-space: nowrap`.

**Zachowanie i treść.** Busy blokuje ponowne kliknięcie (Do testu we wdrożeniu). Etykieta mówi, co się stanie: „Zakończ publikację”, a nie „OK”.

| Zalecane | Niewskazane | Powód |
| --- | --- | --- |
| „Opublikuj ogłoszenie” jako jedyny primary w formularzu | Dwa primary: „Opublikuj” i „Zapisz szkic” | Rozmyta hierarchia. Szkic to secondary |
| Danger + dialog dla „Zakończ publikację” | Danger bez potwierdzenia | Akcja nieodwracalna, dni publikacji przepadają |

**Dostępność.** Kontrast etykiety primary 7.54:1 (1.4.3). Focus: obrys 2px + pierścień (2.4.7). Przycisk ikonowy wymaga `aria-label` (4.1.2). Wyłączony przycisk jest pominięty w kolejności tab. Jeśli użytkownik ma wiedzieć, dlaczego akcja jest niedostępna, użyj `aria-disabled="true"` z opisem (Rekomendacja). Obsługa Enter i Spacji wynika z natywnego `<button>` (Do testu we wdrożeniu).

## 2. Pola formularza

**Przeznaczenie.** `dr-input` dla krótkiego tekstu i liczb. `dr-textarea` dla opisów. `dr-select` dla 3–10 opcji. Przy 2–3 opcjach widocznych naraz lepsze jest radio (§3). `dr-search` służy do przeszukiwania listy lub tabeli.

| Część | Wymagana | Status |
| --- | --- | --- |
| Etykieta `.dr-field__label` | tak, zawsze widoczna | Rekomendacja |
| Znacznik wymagalności `*` | gdy pole wymagane | Rekomendacja, plus atrybut `required` |
| Kontrolka | tak | S01 §4.4 |
| Podpowiedź `.dr-field__hint` | opcjonalna | Rekomendacja |
| Błąd `.dr-field__error` | przy błędzie, zastępuje podpowiedź | Rekomendacja |

**Stany.** default, hover (obrys `--dr-ink-2`), focus (obrys `--dr-action` + pierścień 3px `--dr-focus`, wartość zmierzona na Ashby, S01), błąd (`aria-invalid="true"`, obrys i tekst `--dr-danger`), disabled (tło `--dr-surface-sunken`, tekst `--dr-muted`). Stan sukcesu: nie przewidziano (Rekomendacja: nie oznaczamy poprawnych pól).

**Tokeny i wymiary.** Obrys 1px `--dr-border-input` [v1.1] zamiast `--dr-line-strong` z S01 (patrz §0). Promień 6px, cień `--dr-shadow-field`, min. wysokość 38px, padding 7px 12px, textarea min. 96px. Odstęp etykieta–pole 6px. **Typografia:** etykieta 14/600/20 `--dr-ink`, wartość 15/400/22 `--dr-ink-2`, podpowiedź i błąd 13/18.

**Treść.** Etykieta to rzeczownik („Nazwa stanowiska”). Placeholder to tylko przykład, nigdy jedyna instrukcja. Błąd mówi, co poprawić: „Kwota „od” jest wyższa niż „do””. Długie polskie etykiety zawijają się, nie są ucinane.

| Zalecane | Niewskazane | Powód |
| --- | --- | --- |
| Etykieta nad polem + przykład w placeholderze | Sam placeholder „Nazwa stanowiska” | Placeholder znika po wpisaniu (3.3.2) |
| Błąd pod polem, połączony `aria-describedby` | Czerwony obrys bez tekstu | Kolor nie może być jedyną informacją (1.4.1) |

**Dostępność.** `<label for>` lub owinięcie (1.3.1, 4.1.2). Błąd powiązany przez `aria-describedby` i ogłoszony (3.3.1). Obrys pola 3.38:1 (1.4.11). Strzałka selecta jest gradientem CSS, więc sprawdź ją w trybie wysokiego kontrastu systemu (Do testu we wdrożeniu).

## 3. Checkbox, radio, przełącznik

**Wybór.** Checkbox: niezależne opcje lub zaznaczanie wierszy. Radio: jedna z 2–5 opcji widocznych naraz. Przełącznik (`role="switch"`): ustawienie działające od razu, bez przycisku „Zapisz”, np. „Przyjmuję aplikacje”.

**Anatomia.** Kontrolka 18×18px (przełącznik 36×20px) + etykieta 14/20 + opcjonalny opis `<small>` 13/18 `--dr-muted`. Odstęp 10px.

**Stany.** Niezaznaczony: obrys `--dr-border-input`, tło białe. Zaznaczony: tło `--dr-action`. Nieokreślony (checkbox „zaznacz wszystkie” przy części zaznaczonych): kreska. Wyłączony: tło `--dr-surface-sunken`, etykieta `--dr-muted`. Focus: wspólny obrys. Wszystko to Rekomendacja.

| Zalecane | Niewskazane | Powód |
| --- | --- | --- |
| Przełącznik „Przyjmuję aplikacje” działa od razu | Przełącznik w formularzu z przyciskiem „Zapisz” | Sugeruje natychmiastowy skutek, którego nie ma |
| Grupa w `<fieldset>` z `<legend>` | Luźne checkboxy pod nagłówkiem | Czytnik nie poda kontekstu grupy (1.3.1) |

**Dostępność.** Natywne `input` z `appearance: none`, więc stan obsługuje przeglądarka. Przełącznik: `role="switch"` na checkboxie (APG Switch). Obrys 3.38:1 (1.4.11). Działanie Spacji: Do testu we wdrożeniu.

## 4. Chip, filtr, segment, licznik

**Wybór.** Chip (`.dr-chip`) to etykieta tylko do odczytu: stan, czas, kategoria. Filtr (`.dr-filter`) to przycisk włączający lub wyłączający filtr listy. Segment (`.dr-segment`) przełącza jedną z 2–4 opcji widoku. Licznik (`.dr-count`) to liczba przy zakładce lub linku.

| Wariant chipu | Znaczenie | Tło / tekst | Status |
| --- | --- | --- | --- |
| neutralny | czas, kategoria | `--dr-surface-sunken` / `--dr-ink-2` | S01 §4.2 |
| flag | wymaga uwagi | `--dr-flag-soft` / `--dr-flag` | S01 |
| own / assist | tylko w karcie wkładu | S01 | S01 |
| info | nowe, informacja | `--dr-info-soft` / `--dr-info` | Rekomendacja |
| success (z kropką) | aktywne, opublikowane | `--dr-success-soft` / `--dr-success` | Rekomendacja, patrz §0 |
| danger | wstrzymane, odrzucone | `--dr-danger-soft` / `--dr-danger` | Rekomendacja |

**Wymiary i typografia.** Chip: padding 2px 8px, 12/600/16, promień 999px (S01). Filtr: wysokość 32px, obrys `--dr-border-input`, 13/500, licznik w `--dr-muted`. Włączony filtr: tło `--dr-action-soft`, obrys i tekst `--dr-action`, znak „✓”. Segment: tło `--dr-surface-sunken`, aktywna opcja biała z cieniem.

| Zalecane | Niewskazane | Powód |
| --- | --- | --- |
| Maks. 3 chipy na kartę | 6 chipów w jednym wierszu | Szum, zasada z S01 |
| Filtr ze znakiem „✓” i `aria-pressed` | Filtr odróżniony tylko kolorem | 1.4.1 i 4.1.2 |
| Chip „Wygasa za 3 dni” | Chip „Uwaga!” | Chip mówi, co się dzieje, a nie że coś się dzieje |

**Dostępność.** Kontrast tekstów chipów: 4.60–14.10:1 (1.4.3). Filtr i segment to `<button aria-pressed>` (APG Button, toggle). Segment z pojedynczym wyborem można też zbudować jako radio. Wybór zależy od tego, czy zmienia się treść strony (Do potwierdzenia).

## 5. Awatar

Inicjały w kole: 44px (karta), 36px (lista), 28px (nawigacja). Tło `--dr-line`, tekst `--dr-ink-2` 600. Wariant `--logo` dla firm ma promień 10px i tło `--dr-action-soft`. **S01:** bez zdjęć kandydatów w MVP. **Dostępność:** awatar obok imienia ma `aria-hidden="true"`. Samodzielny awatar (konto w nawigacji) ma `role="img"` i `aria-label`. Tekst `--dr-ink-2` na `--dr-line` daje ok. 10:1.

## 6. Nawigacja aplikacji i okruszki

**Przeznaczenie.** Pasek u góry panelu pracodawcy. Zawiera markę, 3–5 sekcji, główną akcję („Nowe ogłoszenie”) i konto. Okruszki stoją pod paskiem na stronach zagnieżdżonych (ogłoszenie → aplikacje).

| Część | Status |
| --- | --- |
| Marka „DoRoboty.ai” (tekst, „.ai” w `--dr-action`) | Rekomendacja. Logo: Do potwierdzenia, brak w materiałach case’u |
| Linki sekcji z licznikiem | Rekomendacja |
| Bieżąca sekcja: `aria-current="page"`, tło `--dr-surface-sunken`, 600 | Rekomendacja |
| Główna akcja (przycisk sm) + awatar konta | Rekomendacja |

**Układ.** Wysokość 60px, biała, dolna linia `--dr-line`. Poniżej 760px linki chowają się pod przyciskiem „Menu” (`aria-expanded`), a główna akcja znika z paska. Próg 760px to Rekomendacja.

| Zalecane | Niewskazane | Powód |
| --- | --- | --- |
| 4 sekcje: Ogłoszenia, Aplikacje, Pakiety, Firma | Osobna sekcja na każdą funkcję | Pracodawca kupuje rzadko, nawigacja ma być krótka |

**Dostępność.** `<nav aria-label="Główna">`, okruszki `<nav aria-label="Okruszki"><ol>` (APG Breadcrumb). Przycisk menu ma `aria-expanded`. Focus po otwarciu menu i zamykanie klawiszem Esc: Do testu we wdrożeniu (Esc nie jest zaimplementowany w v1).

## 7. Zakładki

**Wybór.** Przełączanie widoków jednego obiektu bez przeładowania: „Aktywne / Szkice / Zakończone”. Do przejść między stronami służą linki nawigacji, nie zakładki.

**Anatomia i stany.** Lista `role="tablist"`, zakładka `role="tab"` z opcjonalnym licznikiem, panel `role="tabpanel"`. Wybrana: tekst `--dr-ink` 600, podkreślenie 2px `--dr-action`. Pozostałe: `--dr-muted` 500, hover `--dr-ink`. Wysokość 40px, odstęp 20px. Za szeroka lista przewija się w poziomie.

**Zachowanie.** Strzałki ←/→, Home i End przenoszą focus i od razu wybierają zakładkę (aktywacja automatyczna, APG Tabs). Zaimplementowane w `doroboty.js`, sprawdzone w Chrome. Czytniki ekranu: Do testu we wdrożeniu.

| Zalecane | Niewskazane | Powód |
| --- | --- | --- |
| Licznik w zakładce: „Szkice 1” | Licznik w osobnym zdaniu nad zakładkami | Krótsza droga do decyzji |

## 8. Karty

**Wybór.** Karta grupuje jeden obiekt, który da się zrozumieć bez otwierania: ogłoszenie, pakiet, kandydata. Dla wielu podobnych obiektów do porównania lepsza jest lista (§9) lub tabela (§10).

| Wariant | Anatomia | Status |
| --- | --- | --- |
| Bazowa `.dr-card` | biała, promień 16px, cień `--dr-shadow`, padding 20/24px; części: head, section (linia), foot | S01 |
| `--flat` | obrys `--dr-line-strong` zamiast cienia, do kart w kartach | Rekomendacja |
| `--interactive` | mocniejszy cień na hover; cała karta nie jest linkiem, linkiem jest tytuł | Rekomendacja |
| Ogłoszenie | logo firmy, tytuł (link), firma · lokalizacja, maks. 3 chipy, statystyki (wyświetlenia / aplikacje / zaproszeni), widełki, akcja | Rekomendacja |
| Pakiet | nazwa, opis, cena 30px z ceną jednostkową, lista cech „✓”, przycisk block. `--featured`: obrys 2px `--dr-action` i chip „Najczęściej wybierany” | Rekomendacja |
| Kafelek liczby | etykieta, wartość 26px, zmiana (`--up` zieleń / `--down` czerwień) z opisem | Rekomendacja |
| Wkład kandydata | S01 §4.1 bez zmian | S01 |

**Typografia.** Tytuł 16/600/22 (w karcie wkładu imię 18/600/24, S01), meta 14/20 `--dr-muted`, statystyki 16/600 z podpisem 13/18.

| Zalecane | Niewskazane | Powód |
| --- | --- | --- |
| Zmiana liczby z wyjaśnieniem: „+2,1 dnia, kandydaci odchodzą po 8+ dniach” | Sama strzałka „↑ 2,1” | Kolor i strzałka nie mówią, czy zmiana jest dobra (1.4.1) |
| Cena pakietu z ceną za ogłoszenie | Sama cena całkowita | Pracodawca porównuje z pojedynczą publikacją |

**Dostępność.** Karta to `<article>` z nagłówkiem. Kafelek ze zmianą „down” w kolorze `--dr-danger` ma też tekst. Wewnątrz karty tylko tytuł jest linkiem, co zapobiega zagnieżdżaniu linków.

## 9. Lista i pasek akcji zbiorczych

**Wybór.** Przegląd wielu aplikacji lub ogłoszeń, kiedy liczy się kto i co, a nie porównanie liczb.

**Anatomia wiersza.** Checkbox → awatar 36px → tytuł (link, ucinany wielokropkiem) + podtytuł 13/18 → dodatek (chip) → akcja (ghost sm). Siatka `auto auto minmax(0,1fr) auto auto`, padding 12/18px, linia `--dr-line`. Hover: tło #FAFAFB. Zaznaczony (`aria-selected`): `--dr-action-soft`. **Mobile (<640px):** awatar znika, a chip schodzi pod tytuł. Sprawdzone przy 390px.

**Pasek akcji zbiorczych.** Pojawia się, gdy zaznaczono ≥1 wiersz. Ciemne tło `--dr-ink`, licznik „N zaznaczone”, akcje sm. Działanie „zaznacz wszystkie” ze stanem nieokreślonym jest w `doroboty.js`.

| Zalecane | Niewskazane | Powód |
| --- | --- | --- |
| Długie nazwisko ucięte z pełnym tekstem w linku | Zawijanie tytułu na 3 linie | Wiersze nierównej wysokości trudniej skanować |

**Dostępność.** Każdy checkbox ma `aria-label` z imieniem. Ogłaszanie pojawienia się paska (`role="status"`): Do testu we wdrożeniu (w v1 brak).

## 10. Tabela danych

**Wybór.** Porównanie liczb między ogłoszeniami (aplikacje, zaproszenia, dni do wygaśnięcia). Nie nadaje się dla kandydatów, tam służy lista lub karta.

**Anatomia.** `<caption>` jako tytuł, nagłówki 12/600 wersalikami `--dr-muted` na #FAFAFB, komórki 14/20, padding 12/16px. Liczby wyrównane do prawej, cyfry tabelaryczne. Pierwsza kolumna to `<th scope="row">`. Sortowanie: przycisk w nagłówku i `aria-sort`. Kontener `.dr-table-wrap` przewija się w poziomie (`tabindex="0"`, `role="region"`).

**Uwaga implementacyjna.** Kontener ma `position: relative`. Bez tego ukryty tekst (`.dr-visually-hidden`) wychodził poza ekran przy 390px. Błąd znaleziony i naprawiony w v1.

**Dostępność.** Struktura tabeli (1.3.1). Przewijany region dostępny z klawiatury (2.1.1). Samo sortowanie nie jest zaimplementowane, to tylko wygląd stanu.

## 11. Komunikat

| Wariant | Znaczenie | Ikona / rola ARIA | Status |
| --- | --- | --- | --- |
| info | kontekst, wyjaśnienie | „i”, `role="note"` | Rekomendacja |
| flag | wymaga uwagi, nie błąd | „!”, `role="note"` | Mechanizm z S01 (flaga z dowodem) |
| success | akcja się udała | „✓”, `role="status"` | Rekomendacja |
| danger | błąd blokujący | „!”, `role="alert"` | Rekomendacja |

**Anatomia.** Lewa krawędź 3px, tło miękkie, ikona 20px, tytuł 600, treść, opcjonalne akcje sm. Promień 0 10px 10px 0. **Treść:** tytuł mówi, co się stało, a treść mówi, co z tym zrobić. **Dostępność:** `role="alert"` tylko dla komunikatów dodanych dynamicznie i pilnych (4.1.3). Ikona ma `aria-hidden`, a znaczenie niesie tytuł.

## 12. Dialog

**Wybór.** Potwierdzenie akcji nieodwracalnej albo krótki formularz, który nie wymaga osobnej strony. Do informacji służy komunikat lub toast, nie dialog.

**Anatomia.** Nagłówek (tytuł h2 + przycisk ✕), treść ze skutkami akcji, stopka z przyciskami (anuluj po lewej, akcja po prawej). Szerokość 560px (`--wide` 920px), promień 16px, cień `--dr-shadow-overlay`, tło za dialogiem rgba(20,20,21,.45).

**Zachowanie.** Natywny `<dialog>` + `showModal()`: pułapka focusu, Esc zamyka, focus wraca do przycisku. Zachowanie przeglądarki sprawdzone w Chrome (otwarcie i Esc). APG Dialog (Modal). Czytniki ekranu: Do testu we wdrożeniu.

| Zalecane | Niewskazane | Powód |
| --- | --- | --- |
| Treść z liczbami: „37 aplikacji zostanie w panelu. Niewykorzystanych dni nie zwracamy.” | „Czy na pewno?” | Decyzja wymaga znajomości skutku |

## 13. Toast

Krótka informacja po akcji, z opcją „Cofnij”. Znika po 6 s. Ciemne tło `--dr-ink`, prawy dolny róg, na mobile pełna szerokość. Region `role="status"`, `aria-live="polite"`. **Uwaga:** 6 s może nie wystarczyć, żeby zdążyć z „Cofnij” (2.2.1). Rekomendacja: wydłużyć albo nie znikać, gdy kursor lub focus jest na toaście (nie zaimplementowane, Do potwierdzenia).

## 14. Stan pusty, szkielet, pasek postępu

- **Stan pusty:** ikona 48px, tytuł h3, jedno zdanie o tym, czego się spodziewać, i jedna akcja. Treść ma wyjaśniać, a nie przepraszać.
- **Szkielet:** kształty treści z animacją połysku. Przy `prefers-reduced-motion` przejścia wyłączone (animacja połysku zostaje, Do poprawy). Kontener ma `aria-busy="true"` i `aria-label`.
- **Pasek postępu:** 6px, `--dr-action` (wariant `--warn` w `--dr-flag-edge`), `role="progressbar"` z wartościami. Pasek udziału z S01 (`.dr-share`) to osobny komponent i nie służy do pokazywania postępu.

## 15. Paginacja

Strzałki, numery stron (bieżąca `aria-current="page"` w `--dr-action`), wielokropek i informacja „21–40 z 152” po prawej. Elementy 34×34px. `<nav aria-label="Strony wyników">`. Rekomendacja: przy listach aplikacji poniżej 50 pozycji paginacja jest zbędna, lepiej przewijać.

---

## Źródła i otwarte kwestie

- Wszystkie rodziny poza 5 z S01 to **Rekomendacje**, zbudowane z tokenów S01. Nie ma ich w żadnym materiale źródłowym DoRoboty.
- **Zdecydowane 2026-11-29:** tokeny [v1.1] i zieleń jako sukces (DESIGN.md §9). **Nadal do decyzji:** logo i marka w nawigacji.
- **Do testu we wdrożeniu:** czytniki ekranu (NVDA, VoiceOver) dla zakładek, dialogu, toastu i paska akcji; zoom 200% i reflow 320px (1.4.10, sprawdzone tylko 390px); tryb wysokiego kontrastu; Esc w menu mobilnym; czas toastu.
- **Testy wykonane:** walidacja struktury skryptem `inspect-html.js` (brak duplikatów id, martwych kotwic i pustych kontrolek, brak przepełnienia przy 1440 i 390px); w Chrome klawiatura w zakładkach, zaznaczanie z paskiem akcji, otwieranie i zamykanie dialogu (Esc), menu mobilne. Kontrast wyliczony z wartości tokenów.
