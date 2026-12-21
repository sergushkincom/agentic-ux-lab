# AGENTS.md

This is a design lab. Each experiment is a small interactive prototype that answers one UX question. Fake data only. No backend and no model calls.

## Experiments

Internal routes live under `src/app/experiments/<slug>/` and are registered in `src/lib/experiments.ts`. The home page and the experiment shell both read that registry. A new internal experiment needs a registry row, a `page.tsx`, a `README.md` (the question, the decisions, and what was left out), a row in the root README table, and a line in `docs/PROJECT.md`.

State comments (`/experiments/state-comments`) pins a note to the step, the open picker, and the frame width. Notes stay in `localStorage`. The shareable link is that state. Opening a note puts the frame back.

Silent approvals (`/experiments/silent-approvals`) groups forty waiting flows by what a yes would do. One decision covers a group. Flows that do not fit are set aside.

Agent HUD (`/experiments/agent-hud`) is a compact strip of fictional agents. Requests that wait for a person rise to the top. Approve or reply is one click, and that agent continues on the strip. The idea comes from https://github.com/jazzenchen/agent-hud-open (Apache-2.0). Do not copy that project's code.

Approval triage (`/experiments/approval-triage`) ranks forty fake ERP runs by risk, then wait. One yes covers a group only when it is low risk, identical and reversible. The rest are read one by one, with the reason. A progress bar, a Remaining / Decided / All filter, collapsed decided rows with Undo, and a finish line that counts clicks saved sit on the same page.

External experiments are registry rows with an `href`. They have no route in this repo.

## Hosting

Cloudflare Pages at https://agentic-ux-lab.pages.dev. Static export only (`output: 'export'`). Build command `npm run build`, output directory `out`. The old https://agentic-ux-lab.vercel.app deployment stays up for now. No server code: no API routes, no middleware, no server actions, no Pages Functions, no `_worker.js`.

## Working here

- Keep each experiment inside its own folder. Do not widen it past its README.
- Fake names only. No real people, no real companies, no secrets.
- Keyboard access, visible focus, and `prefers-reduced-motion` (instant or final state).
- After a change, run `npm run build` and fix it until it passes. CI also runs typecheck, `check:registry`, `check:translation`, unit tests, lint, the static export guard, and Playwright smoke. A separate `cost-guard` workflow fails the pull request if middleware, `force-dynamic`, or image optimization appears.

The owner reviews and merges. Do not push to `main`.
