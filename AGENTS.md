# Working in this repo

A design lab. Each experiment is one route, with fake data and no model calls.

Experiments are registered in `src/lib/experiments.ts`. The home page and the experiment header both read that list. An internal experiment is a folder at `src/app/experiments/<slug>/` with a page and a README. Add a row to the root README table and a line to `docs/PROJECT.md`.

Silent approvals lives at `/experiments/silent-approvals`. Forty waiting flows are grouped by what a yes would do. One decision covers a group. Flows that do not fit are set aside.

Checks: `npm run typecheck`, `npm run check:registry`, `npm test`, `npm run lint`, `npm run build`, then `npm run test:smoke`.

The owner reviews and merges.
