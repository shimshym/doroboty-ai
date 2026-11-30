@AGENTS.md

Start with npm ci and npm run dev. Do not infer work from historical course material. Keep durable task notes in docs/tasks and review the actual diff before claiming completion.

## UI work is based on the DoRoboty design system

Read [GUI.md](GUI.md), then [DESIGN.md](docs/design-system-doroboty/DESIGN.md) and [components/design.md](docs/design-system-doroboty/components/design.md). The participant-accepted DoRoboty system ("A + Gem card") is the required visual direction for new and changed screens; it replaces Poster People (kept in docs/design-system only as history and for its integrity check). Tokens live in src/app/doroboty.css and the host mapping in src/app/doroboty-theme.css. Keep docs/design-system-doroboty as delivered. Validate new UI at desktop/mobile widths and with keyboard/state checks, run ./scripts/verify, update FEATURES.md for actual behavior changes and report actual evidence.
