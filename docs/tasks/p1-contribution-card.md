# P1 contribution card, P3 clarifying question and candidate writing assistant

## Intent

Build the full interface for the prototype chosen in the participant's discovery work (decision "P1 + P3", 2026-11-29): an employer sees, next to each application, what the candidate wrote themselves, what the writing assistant added or widened, and what to ask. The employer can send one clarifying question that the candidate answers without the assistant (P3). To produce the "before / after assistant" pair, the candidate application form regains a simulated writing assistant.

At the participant's request the whole portal switches from Poster People to the participant's own accepted DoRoboty design system ("A + Gem card", `docs/design-system-doroboty/`). This supersedes the earlier Poster People requirement and the earlier removal of the candidate assistant (see `simplify-candidate-application.md`).

## Decisions taken with the participant

- Design: the participant's DESIGN.md everywhere (Inter, neutral Ashby base, indigo = action, green = written by the candidate, pink = added by the assistant, amber = flag with evidence).
- Scope: P1 + P3 + candidate writing assistant.
- Card content: prepared synthetic cards in seed data; new applications get a deterministic, clearly labelled simulated comparison. No LLM calls and no secrets in the frontend.
- Delivery: branch `p1-karta-wkladu`, no commit until asked.

## Acceptance criteria

- Theme: every screen renders with DoRoboty tokens and local Inter; no remote font or runtime request. Colour meanings follow DESIGN.md §7 (Match Score is shown neutrally, because green is reserved for the candidate's own text).
- Candidate: the application form has "own words" notes, a simulated assistant proposal, explicit "use proposal" and editable final answer. Approval still gates submission. Without notes, the answer counts as written without the assistant.
- Employer list: each application row shows initials, name, job, waiting time, the own/assistant share bar (small number, no ranking by it) and a flag icon with text when scope was widened. Filters: all / flagged / awaiting the candidate's answer.
- Employer detail: the contribution card shows the final answer with assistant additions highlighted, legend, the candidate's own claims, the flag block quoting the evidence, two interview questions (each can be added to the recruiting note), the source of the card (prepared vs simulated) and the "Ask the candidate" action.
- P3: the employer sends one editable question (prefilled from the card) while the application is not terminal. The candidate sees it in their application list and detail, answers once (20–600 characters, plain field, no assistant). The answer appears in the employer's card, marked as written without the assistant. Question and answer are immutable once sent.
- Data: version-1 saves and imports stay valid (new fields optional). Seed adds synthetic candidates and applications covering widened, unclear, no-assistant and answered-question cases. Historical case CSVs are not copied into prototype state.
- Docs: FEATURES.md, BRIEF.md, GUI.md, AGENTS.md/CLAUDE.md updated to the new design authority and behaviour.
- Checks: unit tests for the comparison and the new transitions; e2e journeys updated; desktop (1440) and mobile (390) checked in the browser; `./scripts/verify` run and results reported.

## Implementation and verification

- Theme: `src/app/doroboty.css` (product copy of the kit, tokens made global, link colour rule limited to unstyled links), `src/app/doroboty-theme.css` (maps `--gui-*`, `--pp-*` and the shadcn bridge; host typography/surface/navigation/marketplace fixes), local `@fontsource-variable/inter`, Button variants restyled to DoRoboty roles. Poster People illustrations replaced by `src/features/public/hero-visual.tsx` (product-card mock on the homepage, geometric shapes on the listing) at the participant's request.
- Logic: `contribution.ts` (highlighting = words in the final answer that come from the assistant proposal and not from the notes; share bar; widened-scope detection via scope verb stems, evidence = widened sentence closest to the notes; unclear for short notes; prepared cards override the summary), `assistant.ts` (deterministic, gender-aware, Unicode-safe rewrite rules that widen scope like the case assistant).
- Model: optional `preparedCard` and `clarification` on applications, `ask` / `answer_question` transitions with ownership and terminal-stage checks, direct invite from `submitted`. Seed: 7 synthetic candidates and applications in `data/applications.json`.
- UI: `candidates-list.tsx` (employer list and filters), `contribution-card.tsx` (card, share bar, chips, employer question), candidate answer form in `candidate-application.tsx`, notes + assistant in the apply form, persona picker grouped by role, employers land on the candidate list.
- Copy: new Polish UI strings reviewed with the miodkuj skill; three edits applied (question addressed to the candidate, removed a truism, plainer list ordering note).
- Browser check (in-app preview, 1440 and 390 px): candidate list, Julia's card, add-question-to-note, send question, answer as Julia, employer sees answer; Anna's apply with assistant → simulated card for Northstar; home/listing/offer re-themed; no horizontal overflow at 390 px.
- `./scripts/verify` passed: Prettier, design-system integrity (Poster People kit unchanged), ESLint, tsc, 37 unit tests (10 new), participant packet verification, production build (existing large-chunk warning) and 36 Chromium journeys including axe WCAG A/AA checks. Seven journeys that asserted Poster People CSS values or the absence of the assistant were updated to the new design and behaviour; two new journeys cover P1/P3 and the assistant → simulated card path.

## Separate review

Self-review of the full diff (no second agent): checked hook order in early-return components, ownership/terminal checks in transitions, version-1 compatibility (new fields optional), that the card never orders the list, and that no network calls or secrets were added. Known limits: the comparison is word-stem based and can misattribute words the candidate typed after using the proposal only when they also appear in the proposal; existing browser saves do not receive the new seed until reset; no human review or usability test has been run.
