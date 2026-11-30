# Production readiness fixes before publishing the P1/P3 prototype

## Intent

The production-readiness audit (docs/production-readiness.html, 2026-11-30) found three gaps the agent can close locally before the prototype is published on a static host for AIPH participants and testing recruiters:

1. An unexpected render error leaves a blank page with no way to recover.
2. Two tabs of the same browser silently overwrite each other's local save.
3. There is no written check to run right after publishing.

Out of scope (participant decisions): hosting provider, committing the branch, incident owner, support channel.

## Acceptance criteria

- An app-level error boundary shows "Coś poszło nie tak" with reload, download of the raw local save (if any) and a confirmed reset. Nothing is logged or sent.
- When another tab saves the scenario, this tab shows a notice with a reload button and stops writing to localStorage until reload, import or reset. In-memory work continues.
- Both behaviours are covered by Playwright journeys; FEATURES.md (SYS-09, SYS-13) describes them.
- `./scripts/verify` passes.

## Release decisions (participant, 2026-11-30)

- Host: Netlify, built from this repository. Audience: AIPH participants and a few testing recruiters; synthetic data only.
- First publish done on 2026-11-30 after the clean pre-deployment report (see "Published release" below).
- Incident owner: the repository owner (shimshym). Testers report problems in the prototype thread on Circle; the footer, privacy page and error screen say so.

## Release on Netlify

`netlify.toml` fixes the build (`npm run build`, publish `dist`, Node from `.nvmrc`) and adds basic headers (nosniff, no-referrer, DENY framing, noindex). A release is one Git commit; the deploy page in Netlify shows which commit it built. Before publishing a commit, run `./scripts/verify` on it.

First connection (when the participant decides to deploy): app.netlify.com/start → "Connect Git repository now" → GitHub → shimshym/doroboty-ai → choose the branch to publish → keep the detected build settings from `netlify.toml`.

### Published release (2026-11-30)

- Netlify project: `doroboty-ai-tpkd`, linked to GitHub `shimshym/doroboty-ai`, production branch `p1-karta-wkladu`.
- Production URL: https://doroboty-ai-tpkd.netlify.app/ (commit `94b136d`, deploy `6b0d58d112a3d13c2b2ea2de`).
- Environment variables: none needed. The app is static, has no API keys, database or external login provider; role selection is simulated.
- Visitor access: the Netlify team login applies only to non-production deploys. Production is open to anyone with the link and served with `noindex`.
- Live headers checked with curl: HTTPS + HSTS, nosniff, no-referrer, DENY framing, `X-Robots-Tag: noindex, nofollow`.
- Post-publish smoke check: all 7 steps passed in a fresh browser session (storage cleared) at desktop width and 390 px. The console had no errors and there were no failed requests. The export was checked in the page (a 44 KB `doroboty-scenariusz.json` blob) without saving the file.
- Observations: Netlify shows a "Powered by Netlify" badge at the bottom right that partly covers content on mobile. Signing in with `next=/app/kandydaci/application-julia` lands on the candidate list, not the card. `./scripts/verify` had one flaky failure in `tests/e2e/prototype.spec.ts:598`, which passed 3/3 on rerun.

## Rollback

Netlify keeps every deploy. Deploys tab → open the last good deploy → "Publish Deploy". This is instant and does not rebuild. With auto publishing on, the next push would overwrite the rollback, so also use "Lock to stop auto publishing" on the Deploys list until the fix is ready, then "Unlock to start auto publishing". Data is not affected: it lives in each tester's browser.

## Incident response

1. A tester reports on Circle (or the owner notices it in the smoke check).
2. The owner opens the published URL in a private window and repeats the failing step.
3. If the site is broken for everyone: roll back as above and post on Circle that the previous version is back.
4. If only one tester is affected: ask them to use "Zacznij od nowa" on the error screen or "Resetuj scenariusz" in settings (after "Pobierz zapis" if they want to keep their data).
5. Fix on a branch, run `./scripts/verify`, publish, run the smoke check, unlock auto publishing.

## Post-publish smoke check

Run on the published URL right after every deployment, in a fresh private window, then at 390 px width:

1. The homepage loads with the DoRoboty theme and the browser console shows no errors or failed requests.
2. `#/oferty` lists jobs; one offer page opens.
3. Sign in as Karolina Wiśniewska, open `#/app/kandydaci`, filter "Zakres poszerzony", open Julia's card.
4. Add a card question to the note, send Julia a question; switch to Julia, answer it; switch back and see the answer in the card.
5. Reload the page: the answer is still there.
6. Settings: export works; "Resetuj scenariusz" restores the seed.
7. Note the commit and URL checked in the readiness report.

If any step fails, republish the previous working commit and tell testers to reset the scenario.

## Verification

- `src/features/prototype/error-boundary.tsx` wraps the app (`app.tsx`); `store.tsx` listens for `storage` events and skips non-replacing saves; `shell.tsx` shows the notice.
- New Playwright journeys: "an unexpected render error shows a recovery screen…" and "a change saved in another tab stops this tab from overwriting it".
- `docs/production-readiness.html` is generated by the readiness skill and added to `.prettierignore` (it must not be reformatted).
- `./scripts/verify` passed on 2026-11-30: 37 unit tests, 38 Chromium journeys, build.
- In-app browser: recovery screen checked at desktop and 375 px (simulated failure on `#/app/kandydaci`).
- Circle reporting hint added to the footer (`shell.tsx`), privacy page (`settings.tsx`) and error screen; `netlify.toml` added. The Netlify UI steps above were checked against docs.netlify.com on 2026-11-30.
- Self-review only; no second agent or human review.
