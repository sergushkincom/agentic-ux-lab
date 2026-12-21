# Agentic UX Lab — project passport

Interaction problems in AI and enterprise software, built rather than described. Live at [https://agentic-ux-lab.pages.dev](https://agentic-ux-lab.pages.dev). The old [https://agentic-ux-lab.vercel.app](https://agentic-ux-lab.vercel.app) deployment stays up for now.

Prototype only. Fake data throughout. No backend and no model calls.

## Who it is for

A person who lands on the repo and needs to see the interaction, not only read about it. The questions are the ones a static comp cannot answer: latency, streaming, autonomy, trust, and a finite allowance.

## What runs in this repo

Ten experiments are routes here. All but Approval triage have a short README GIF of its main interaction, captured from the running app.

| Experiment | Question | Live | README |
| --- | --- | --- | --- |
| 02 · Usage widget | When you're spending a finite allowance, what number do you actually need to see? | [Live](https://agentic-ux-lab.pages.dev/experiments/usage-widget) | `docs/usage-widget.gif` |
| Translation trust | When a system rewrites what you say, how do you know what it changed? | [Live](https://agentic-ux-lab.pages.dev/experiments/translation-trust) | `docs/translation-trust.gif` |
| State comments | When someone leaves feedback on a running prototype, how does the next person land on exactly the moment it was about: the step, the open picker and the screen width, not just the page? | Route `/experiments/state-comments` | `docs/state-comments.gif` |
| Draft review | When an assistant writes a draft for you, how do you review it in less time than writing it, change what matters, and still own the result? | Route `/experiments/draft-review` | `docs/draft-review.gif` |
| Quiet approvals | When many agent actions are waiting, how does a person approve by consequence, with the ones that do not fit pulled out? | Route `/experiments/quiet-approvals` | `docs/quiet-approvals.gif` |
| Absence coverage | When an assistant covers for you for a week, what was it allowed to do, who decided, and what do you read first on Monday morning? | Route `/experiments/absence-coverage` | `docs/absence-coverage.gif` |
| Sourced answers | When an assistant answers from your documents, how do you tell a sentence that rests on a source from a confident guess, without reading every source? | Route `/experiments/sourced-answers` | `docs/sourced-answers.gif` |
| Silent approvals | What does the interface look like when forty flows are waiting for a person instead of one, and a single decision covers every flow that would do the same thing? | Route `/experiments/silent-approvals` | `docs/silent-approvals.gif` |
| Agent HUD | When several agents run at once, how do you see which one is waiting for you, and let it continue, without opening each one? | Route `/experiments/agent-hud` | `docs/agent-hud.gif` |
| Approval triage | When forty agent runs wait for approval, which ones can share one yes, and which ones does a person still read one by one? | Route `/experiments/approval-triage` | — |

Translation trust, State comments, Draft review, Quiet approvals, Absence coverage, Sourced answers, Silent approvals, Agent HUD, and Approval triage have no number. The source does not publish one. The Agent HUD strip takes its idea from [Agent HUD](https://github.com/jazzenchen/agent-hud-open) (Apache-2.0) and copies none of that code.

The usage-widget GIF is the widget in use: effort goes from Medium to High, and the binding window flips from time left to time early. Right-click changes the size.

The Translation trust GIF is the note a sender would send. Show original puts their words under the rewrite. Opening the softened line and choosing Restore puts "The parts will be late." back. The GIF is 960×1182, 8.4 seconds, about 210 KB. It was captured with Playwright from the running app.

README GIFs were added for State comments, Draft review, Quiet approvals, Absence coverage, Sourced answers, Silent approvals, and Agent HUD. Each is the main interaction, captured the same way, at 960 px wide.

The index also links experiments that live in other repos: Workflow canvas (01), Knowledge Atlas, Keyword Tracker, and Permission rings. Those are not routes in this app.

The home page is a grid of cards. Each card shows a drawn preview of that prototype and lifts slightly on hover. The lift is off when the system asks for reduced motion. A new experiment without a drawing yet still gets a plain plate. Behind the grid, a slow Paper mesh washes the page with soft light and follows light or dark. Reduced motion, or a browser without WebGL, leaves a still gradient of the same colours. Each internal experiment has its own README: the question, the decisions, and a list of what was deliberately not built.

## Stack and checks

Next.js · TypeScript · Tailwind CSS. The home wash is a Paper shader. Node 22, pinned in `.nvmrc`. Install with `npm ci`.

Hosting is Cloudflare Pages at [https://agentic-ux-lab.pages.dev](https://agentic-ux-lab.pages.dev). Static export only (`output: 'export'`). Build command `npm run build`, output directory `out`. The old [https://agentic-ux-lab.vercel.app](https://agentic-ux-lab.vercel.app) URL stays up for now. No server code: no API routes, no middleware, no server actions, no Pages Functions, no `_worker.js`.

```bash
npm run typecheck
npm run check:registry
npm run check:translation
npm test
npm run lint
npm run build
npm run check:static
npm run test:smoke
```

`npm run test:smoke` is Playwright over the index and every internal experiment route. Run `npm run build` first. Smoke serves the static `out` directory. `npm run check:static` fails if that output contains `functions/` or `_worker.js`, or if `next.config` drops `output: 'export'`. CI is `.github/workflows/ci.yml`, on pull requests and pushes to `main`. A separate `cost-guard` workflow fails the pull request if `middleware.ts` or `proxy.ts` appears, if a route sets `force-dynamic`, or if image optimization is left on.

## Status

Shipped and live:

- Usage widget, with the README GIF and the two stills under it.
- Translation trust, with a live link in the experiments table and a README GIF beside the usage-widget GIF.
- README GIFs for State comments, Draft review, Quiet approvals, Absence coverage, Sourced answers, Silent approvals, and Agent HUD.
- Registry-driven index and experiment shell. The index is a card grid with a preview of each experiment.
- Home cards lift on hover, and stay still when reduced motion is on.
- A soft light wash behind the home grid. It is still when motion is reduced or WebGL is missing.
- Open Graph image for links to the site.
- Unit tests for the usage-widget formatters and the translation-trust script, plus the Playwright smoke.

State comments is a route in this repo. A note stores the step, whether the time picker is open, and the frame width. Opening the note puts that frame back, including the seeded note about the picker clipping at 360 px. Comments stay in localStorage. The link is that state.

Draft review is a route on this branch. A scripted reply is reviewed by the decisions the assistant made, not by paragraph: keep, change, or ask why. It is not on the lab site until this branch merges.

Quiet approvals groups pending actions by consequence. One decision covers a group. Exceptions stay outside that decision.

Absence coverage is a route on this branch. A plan set on Friday decides what the Monday report says about one scripted week. It is not on the lab site until this branch merges.

Sourced answers is a route on this branch. Each sentence of a scripted answer says what it rests on: one passage, several passages put together, or nothing. It is not on the lab site until this branch merges.

Silent approvals groups forty waiting flows by what a yes would do. One decision covers a group. Flows that do not fit are set aside.

Agent HUD is a route on this branch. Six fictional agents sit on one strip. The ones waiting for a person lead, and one click approves or replies so that agent continues. It is not on the lab site until this branch merges.

## Out of scope

Each experiment README lists what that screen does not do. In short: no model calls, no accounts, no real send, and no second automatic rewrite after a person corrects a line.

## Rules

- MIT license (`LICENSE`, copyright 2026 sergushkin.dev).
- Fake data only. Do not add real company names or real people.
- One experiment answers one question. Do not widen a screen past its README.
- Owner: Denys Sergushkin. He merges.

State comments: the prototype sits in a measured frame. Opening a note restores the step, the picker, and the width. A new comment opens into the list and a short highlight fades. The empty filter shows an icon, a line, and Show resolved. Reduced motion keeps the motion still.

Approval triage ranks forty fake ERP runs by risk, then wait. One yes covers a group only when it is low risk, the same change every time, and reversible. The rest are read one by one, and each group says why. The page shows queue progress by risk, a Remaining / Decided / All filter, collapsed decided rows with Undo, and how many clicks the shared yeses saved once the queue is finished.
