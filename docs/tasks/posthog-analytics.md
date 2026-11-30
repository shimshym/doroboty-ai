# PostHog analytics on the hosted prototype

Intent: see how testers use the published Netlify build (pageviews, clicks, session replay)
without collecting what they type or the personal content they read.

Acceptance:

- posthog-js initialises only when `VITE_POSTHOG_KEY` is present at build time (Netlify env var,
  optional `VITE_POSTHOG_HOST`, default EU cloud). Local dev, e2e and forks send nothing.
- Autocapture on; pageview captured on every hash-route change (`history_change`).
- Session replay: all inputs masked; text inside `[data-private]` masked.
- Autocapture events whose element chain contains `data-private` lose element text.
- Production check: PostHog Activity → Live shows `$pageview` and `$autocapture` from the
  Netlify URL with the right project.
