# GUI — DoRoboty.ai design system

The required visual direction for new and changed screens is the participant-accepted **DoRoboty design system** ("A + Gem card", DESIGN.md v1.1). It replaces Poster People as the visual authority (decision recorded in [docs/tasks/p1-contribution-card.md](docs/tasks/p1-contribution-card.md)).

## Read first

1. [DESIGN.md](docs/design-system-doroboty/DESIGN.md): tokens, their provenance, colour meanings, contribution-card anatomy and implementation rules (§7, §9).
2. [Agent entry point](docs/design-system-doroboty/components/design.md) and [component documentation](docs/design-system-doroboty/components/komponenty.md): classes, variants, states, accessibility.
3. Examples to open in a browser: [components](docs/design-system-doroboty/components/examples/komponenty.html), [employer panel](docs/design-system-doroboty/components/examples/panel-pracodawcy.html), [candidates](docs/design-system-doroboty/components/examples/app-kandydaci.html).

## Implement in this app

- `src/app/doroboty.css` is the product copy of the kit: global `--dr-*` tokens plus `dr-*` component classes. `src/app/doroboty-theme.css` maps the legacy host tokens (`--gui-*`, `--pp-*`, shadcn bridge) onto DoRoboty values and adjusts host screens. Change tokens there, not per screen.
- Colour meanings are hard rules: indigo = action / current position; green = written by the candidate (and success); pink = added by the assistant; amber = flag that always shows its evidence. Match Score is a neutral fact. Never rank candidates by the share bar.
- Font: local Inter (`@fontsource-variable/inter`), no remote fonts. Radii 6 / 10 / 16 / 999 px. No illustrations: use the product-card mock or geometric shapes in `src/features/public/hero-visual.tsx`.
- Keep React/TypeScript/Vite, hash routes, Base UI `render` composition, Zod/local operations and existing primitives (`src/components/ui`). Do not create a parallel button library; `dr-*` classes are for layout and DoRoboty-specific pieces (cards, chips, share bar, alerts, lists).
- Keep `docs/design-system-doroboty/` as delivered (reference). The previous Poster People kit stays in `docs/design-system/` for history and its integrity check only.
- Check desktop (1440) and mobile (390), keyboard focus, long content and error states. Run `./scripts/verify` and report actual results.
