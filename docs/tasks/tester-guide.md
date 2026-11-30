# Tester guide on the published URL

## Intent

The published Netlify URL should take a tester straight to the feature under test (P1 contribution card + P3 clarifying question) instead of the marketplace homepage. A short guide at the top says what to click; the relevant view sits below it.

## Acceptance criteria

- Opening the bare production URL lands on Julia Mazur's card as Karolina Wiśniewska with the guide visible.
- The guide shows three steps; the current one is derived from scenario state (question sent, answer given), not from clicks on the guide.
- A step button switches persona and view, and is hidden when the tester is already there.
- The guide can be collapsed; "Zacznij od nowa" resets the scenario and returns to step 1.
- Local development, e2e and participant forks keep the homepage on `/`: the redirect needs `VITE_TESTER_ENTRY=1`, set only in `netlify.toml`. `#/start` works everywhere.
- DoRoboty tokens (indigo = current step, green = done), keyboard reachable, axe-clean, works at 390 px.

## Decisions

- The redirect only fires when the URL has no hash, so the logo link (`#/`) still reaches the homepage.
- Guide visibility uses its own localStorage key, so it survives a scenario reset and is not part of export/import.

## Verification

Recorded in the commit that introduces it: `./scripts/verify`, the "tester guide" e2e tests and a manual pass in the browser preview (desktop and 390 px).
