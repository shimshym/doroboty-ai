# design.md: jak budować strony DoRoboty.ai (punkt wejścia dla agenta)

Pakiet v1 · 2026-11-29. Czytaj w tej kolejności: ten plik → `../DESIGN.md` (tokeny i ich pochodzenie, zaakceptowane) → `komponenty.md` (szczegóły rodzin, do/don't, dostępność).

## Co jest w pakiecie

| Plik | Rola |
| --- | --- |
| `doroboty.css` | Tokeny (`--dr-*`) i wszystkie komponenty. Jeden plik, bez zależności |
| `doroboty.js` | Zachowania: zakładki, filtry/segmenty, dialog, menu mobilne, toast, zaznaczanie z paskiem akcji |
| `examples/komponenty.html` | Każdy komponent w wariantach i stanach |
| `examples/panel-pracodawcy.html` | Złożony widok: nawigacja, komunikat, kafelki, zakładki, karty ogłoszeń, lista z akcjami zbiorczymi, dialog z pakietami |

**Uruchomienie:** otwórz plik HTML z `examples/` w przeglądarce. Nie trzeba serwera.
**Import w nowej stronie:**

```html
<link rel="stylesheet" href="ŚCIEŻKA/design/components/doroboty.css">
<script src="ŚCIEŻKA/design/components/doroboty.js" defer></script>
<body class="dr"> … </body>
```

Klasa `.dr` na `<body>` (lub kontenerze) włącza tokeny i bazową typografię. Font: stos `Inter, -apple-system, "Segoe UI", Roboto, sans-serif`. Inter nie jest dołączony. Bez niego renderuje się font systemowy. W projekcie z bundlerem dodaj Inter (np. `@fontsource/inter`, wagi 400/500/600/700).

## Charakter i priorytety

Spokojne narzędzie do czytania i decyzji. Neutralna baza (#FCFCFE, grafitowy tekst), jeden kolor akcji (indygo #473BCE). Ekspresja pochodzi z treści i precyzji, nie z koloru ani ilustracji. Kolejność priorytetów przy konflikcie: **czytelność → jednoznaczność koloru → gęstość → estetyka**.

**Znaczenia kolorów (twarde):**

| Kolor | Znaczy | Nigdy |
| --- | --- | --- |
| Indygo `--dr-action` | akcja, zaznaczenie, bieżąca pozycja | tekst informacyjny, podświetlenie |
| Zieleń `--dr-own`/`--dr-success` | tekst kandydata (w karcie wkładu), sukces/aktywne | akcja (Dover tak robi, my nie) |
| Róż `--dr-assist*` | tekst dopisany przez asystenta | cokolwiek innego |
| Bursztyn `--dr-flag*` | wymaga uwagi, zawsze z wyjaśnieniem | błąd |
| Czerwień `--dr-danger*` | błąd, akcja nieodwracalna | ostrzeżenie |

## Kompozycja stron

- **Szkielet:** `.dr-nav` (60px) → `<main class="dr-container">` (max 1200px, padding 24px, na mobile 16px) → sekcje w `.dr-stack` z odstępem 24px.
- **Nagłówek strony:** `.dr-h1` + `.dr-small` z kontekstem po lewej. Akcje (`.dr-row`) po prawej: maks. jedna primary.
- **Kolejność treści:** to, co wymaga decyzji (komunikat flag) → liczby (kafelki) → obiekty (karty/tabela/lista).
- **Siatki:** `.dr-grid` z `--dr-col` (min. szerokość kolumny), np. `style="--dr-col:340px"` dla kart ogłoszeń, `220px` dla kafelków.
- **Wybór kontenera dla wielu obiektów:** porównanie liczb → `.dr-table`. Ludzie i decyzje → `.dr-list`. Obiekty do zrozumienia bez otwierania → `.dr-card` w `.dr-grid`.

## Publiczne klasy (skrót; pełne warianty w `komponenty.md`)

| Rodzina | Klasy / atrybuty |
| --- | --- |
| Typografia | `dr-h1`, `dr-h2`, `dr-h3`, `dr-body`, `dr-small`, `dr-caption`, `dr-label`, `dr-num` |
| Układ | `dr-container`, `dr-stack`, `dr-row`, `dr-grid` (+ `--dr-col`), `dr-visually-hidden` |
| Przycisk | `dr-btn` + `--primary`/`--secondary`/`--ghost`/`--danger`, `--sm`, `--icon` (wymaga `aria-label`), `--block`; stany: `disabled`, `aria-busy="true"` |
| Pola | `dr-field` > `dr-field__label` (+ `dr-req`), `dr-input`/`dr-select`/`dr-textarea`, `dr-field__hint`, `dr-field__error`; błąd: `aria-invalid="true"` + `aria-describedby`; `dr-search` |
| Wybór | `<label class="dr-check"><input type="checkbox|radio">…</label>`, `<label class="dr-switch"><input type="checkbox" role="switch">…</label>` |
| Chipy | `dr-chip` + `--flag`/`--own`/`--assist`/`--info`/`--success`/`--danger`, `dr-chip__dot`; `dr-filter` (`data-dr-toggle aria-pressed`), `dr-segment` (`data-dr-single`), `dr-count` (+`--action`) |
| Awatar | `dr-avatar` + `--sm`/`--xs`/`--logo` |
| Nawigacja | `dr-nav` > `dr-nav__inner` > `dr-nav__brand`, `dr-nav__links` > `dr-nav__link` (`aria-current="page"`), `dr-nav__end`, `dr-nav__toggle`; `dr-crumbs` |
| Zakładki | `[data-dr-tabs]` > `dr-tabs__list[role=tablist]` > `dr-tab[role=tab][aria-controls]`, `dr-tabs__panel[role=tabpanel]` |
| Karty | `dr-card` (+`--flat`/`--interactive`), `dr-card__head`/`__title`/`__meta`/`__section`/`__foot`/`__aside`; ogłoszenie `dr-job__facts`/`__stats`/`__salary`; pakiet `dr-plan` (+`--featured`, `__badge`, `__price`, `__list`); `dr-stat` (`__value`, `__delta--up|--down`); `dr-share` (`__own`, `__assist`); `mark.dr-assist` |
| Lista | `dr-list` > `dr-list__row` > (checkbox, `dr-avatar`, `dr-list__main` > `__title`/`__sub`, `dr-list__extra`, akcja); `dr-bulkbar[data-dr-bulk]`; zaznaczanie: `data-dr-select-all="x"` / `data-dr-select="x"` |
| Tabela | `dr-table-wrap[role=region][tabindex=0]` > `table.dr-table` z `<caption>`, `th[scope]`, `.dr-num`, `th[aria-sort] > button` |
| Komunikat | `dr-alert` + `--info`/`--flag`/`--success`/`--danger`, `dr-alert__icon`/`__title`/`__body`/`__actions` |
| Dialog | `<dialog class="dr-dialog">` (+`--wide`), `__head`/`__body`/`__foot`; otwieranie `data-dr-open="id"`, zamykanie `data-dr-close` |
| Toast | `window.drToast('Tekst', {action:'Cofnij'})` lub `data-dr-toast="…" data-dr-toast-action="…"` |
| Inne | `dr-empty` (`__icon`), `dr-skeleton`, `dr-progress` (+`--warn`), `dr-pager` (`__info`) |

## Granice rozszerzania

- Nowy komponent buduj z istniejących tokenów. Nowy kolor lub promień wymaga decyzji i wpisu do `../DESIGN.md`.
- Nie dodawaj: gradientów, ikon „AI ✨”, cieni innych niż 3 zdefiniowane, promieni spoza 3/6/10/16/999px, procentu w dużym badge’u (patrz DESIGN.md §7).
- Nie twórz ciemnego motywu. Nie był projektowany.
- Komponenty S01 (karta wkładu) i tokeny `--dr-own`/`--dr-assist` mają znaczenie produktowe. Nie używaj ich dekoracyjnie.

## Jak sprawdzić wynik

1. Otwórz stronę przy 1440 i 390px: bez poziomego przewijania strony (tabele przewijają się w swoim kontenerze).
2. Uruchom w konsoli `inspect-html.js` ze skilla `visual-direction-research`: zero duplikatów id, martwych kotwic i pustych kontrolek.
3. Przejdź stronę klawiaturą: widoczny focus (obrys indygo) na każdym elemencie, zakładki strzałkami, dialog zamyka Esc.
4. Sprawdź, że na widok przypada jedna primary, a kolory trzymają znaczenia z tabeli powyżej.

## Otwarte kwestie (z `komponenty.md`)

Tokeny [v1.1] i zieleń jako sukces są zaakceptowane (DESIGN.md §9). Logo marki do ustalenia. Testy czytników ekranu i zoomu 200% nie zostały wykonane.
