# AGENTS.md

This is a design lab. Each experiment is a small interactive prototype that answers one UX question. Fake data only. No backend and no model calls.

## Experiments

Internal routes live under `src/app/experiments/<slug>/` and are registered in `src/lib/experiments.ts`. The home page and the experiment shell both read that registry. A new internal experiment needs a registry row, a `page.tsx`, a `README.md` (the question, the decisions, and what was left out), and a row in the root README table.

Agent HUD (`/experiments/agent-hud`) is a compact strip of fictional agents. Requests that wait for a person rise to the top. Approve or reply is one click, and that agent continues on the strip. The idea comes from https://github.com/jazzenchen/agent-hud-open (Apache-2.0). Do not copy that project's code.

External experiments are registry rows with an `href`. They have no route in this repo.

## Working here

- Keep each experiment inside its own folder. Do not widen it past its README.
- Fake names and companies only. No real people, no real companies, no secrets.
- Keyboard access, visible focus, and `prefers-reduced-motion` (instant or final state, no decorative motion).
- After a change, run `npm run build` and fix it until it passes. CI also runs typecheck, `check:registry`, `check:translation`, unit tests, lint, and Playwright smoke.

The owner commits and merges. Do not push to `main`.
