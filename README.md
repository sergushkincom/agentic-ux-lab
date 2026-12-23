# Agentic UX Lab

Live at [https://lab.sergushkin.dev](https://lab.sergushkin.dev).

Interaction problems in AI and enterprise software, built rather than described.

I'm a product designer working on complex B2B systems — ERP, workflow tooling,
AI-enabled platforms. When a design question is about latency, streaming, autonomy or
trust, a static comp cannot answer it. So I build the answer first, feel where it
breaks, and take it back into Figma once the interaction is settled.

This repo is where those questions get built. One experiment at a time.

![The usage widget in use: switching effort from Medium to High turns Opus from "44m left" to "5m early", then the large size shows the same flip with the advisory "Medium effort would last past the reset."](./docs/usage-widget.gif)

*Effort is a lever: Medium → High flips Opus from "44m left" to "5m early". Right-click switches the size, as on a real widget.*

[![Translation trust: the rewrite marks a softened line, a left-out cause, and an unsure sentence. Show original, open the softened line, and Restore puts "The parts will be late." back.](./docs/translation-trust.gif)](https://lab.sergushkin.dev/experiments/translation-trust)

*[Translation trust](https://lab.sergushkin.dev/experiments/translation-trust): the original stays one click away, and Restore puts "The parts will be late." back in the note.*

![State comments: opening the note about the clipped picker puts the frame on step 2, the time picker open, at 360 px. The last time chip is cut off.](./docs/state-comments.gif)

*State comments: opening that note puts the frame back on step 2, with the picker open, at 360 px. The last time chip is still cut off.*

![Draft review: changing the date decision rewrites that sentence to "Yes, you will have the report on Friday 14 March."](./docs/draft-review.gif)

*Draft review: changing the date rewrites that sentence. The draft now says the report goes out on Friday 14 March.*

![Quiet approvals: the visible-to-others list opens, one action is pulled out, and Approve covers the seven that remain.](./docs/quiet-approvals.gif)

*Quiet approvals: one button covers the group. Pulling an action out changes the number before the decision.*

![Absence coverage: Friday turns off moving meetings, and Monday's report starts with what still waits, including the meetings that were turned off.](./docs/absence-coverage.gif)

*Absence coverage: turn off moving meetings on Friday. Monday starts with what still waits, and says you turned that off.*

![Sourced answers: opening the worked-out sentence shows the two passages it rests on, with the quoted words underlined, and the sum that makes €200.](./docs/sourced-answers.gif)

*Sourced answers: the €200 line is worked out from two passages. Opening it shows both, and the sum.*

![Silent approvals: the slips for someone who would be told open, one flow is set aside, and Approve covers the seven that remain.](./docs/silent-approvals.gif)

*Silent approvals: the slips open, one flow is set aside, and one yes covers the seven that remain.*

![Agent HUD: Quill is waiting at the top. Approve bay A sends Quill back to work, and Mote, still waiting, leads the strip.](./docs/agent-hud.gif)

*Agent HUD: Quill is waiting, so Quill leads. Approve bay A, and Quill goes back to work on the strip.*

![A macOS desktop widget showing Opus will run out about 18 minutes before its limit resets](./preview.png)

*The widget reports the window that runs out first, and says so in time — not percent.*

![The widget's context menu, with Remove Widget and Edit Widgets greyed out](./preview-menu.png)

*A real widget's menu has these items. Their absence is what would give the prototype away.*

## Experiments

| # | Experiment | The question it answers | Demo |
|---|------------|-------------------------|------|
| 01 | Workflow canvas | What does an interface look like when a system is honest about not knowing, and hands the decision back to a person? | [Live →](https://workflow.sergushkin.dev/experiments/workflow-canvas) |
| 02 | [Usage widget](src/app/experiments/usage-widget) | When you're spending a finite allowance, what number do you actually need to see? | [Live →](https://lab.sergushkin.dev/experiments/usage-widget) |
| | [Translation trust](src/app/experiments/translation-trust) | When a system rewrites what you say, how do you know what it changed? | [Live →](https://lab.sergushkin.dev/experiments/translation-trust) |
| | [State comments](src/app/experiments/state-comments) | When someone leaves feedback on a running prototype, how does the next person land on exactly the moment it was about: the step, the open picker and the screen width, not just the page? | Route `/experiments/state-comments` |
| | [Draft review](src/app/experiments/draft-review) | When an assistant writes a draft for you, how do you review it in less time than writing it, change what matters, and still own the result? | Route `/experiments/draft-review` |
| | [Quiet approvals](src/app/experiments/quiet-approvals) | When many agent actions are waiting, how does a person approve by consequence, with the ones that do not fit pulled out? | Route `/experiments/quiet-approvals` |
| | [Absence coverage](src/app/experiments/absence-coverage) | When an assistant covers for you for a week, what was it allowed to do, who decided, and what do you read first on Monday morning? | Route `/experiments/absence-coverage` |
| | [Sourced answers](src/app/experiments/sourced-answers) | When an assistant answers from your documents, how do you tell a sentence that rests on a source from a confident guess, without reading every source? | Route `/experiments/sourced-answers` |
| | [Silent approvals](src/app/experiments/silent-approvals) | What does the interface look like when forty flows are waiting for a person instead of one, and a single decision covers every flow that would do the same thing? | Route `/experiments/silent-approvals` |
| | [Agent HUD](src/app/experiments/agent-hud) | When several agents run at once, how do you see which one is waiting for you, and let it continue, without opening each one? | Route `/experiments/agent-hud` |
| | [Approval triage](src/app/experiments/approval-triage) | When forty agent runs wait for approval, which ones can share one yes, and which ones does a person still read one by one? | Route `/experiments/approval-triage` |
| | Knowledge Atlas | What if the way an AI sorted your notes were something you could see, question and overrule, and the AI then left your correction alone? | [Live →](https://atlas.sergushkin.dev) |
| | Keyword Tracker | A keyword rank tracker where the table is the chart — a clickable prototype in React and TypeScript. | [Live →](https://keywords.sergushkin.dev) |
| | Permission rings | When a scheduling agent can take other people's time, how does a person say how far it may go — without a settings page nobody reads, and without turning every booking into a request? | [Live →](https://permission-rings.sergushkin.dev) |

## Stack

Next.js · TypeScript · Tailwind CSS. Fake data throughout — no backend, no model calls.
Install with npm from `package-lock.json` (`npm ci`).

## Checks

Pull requests and pushes to `main` run on the Node version pinned in `.nvmrc`
(22, also declared as `22.x` in `package.json` `engines`) in GitHub Actions
(`.github/workflows/ci.yml`):

```bash
npm ci
npm run typecheck
npm run check:registry
npm run check:translation
npm test
npm run lint
npm run build
npm run check:static
npm run test:smoke
```

`npm run test:smoke` is a Playwright pass over the site index and every internal
experiment route. Run `npm run build` first. Smoke serves the static `out`
directory. `npm run check:static` fails if that output is not a plain static export.

A separate `cost-guard` workflow (`.github/workflows/cost-guard.yml`) fails the
pull request if `middleware.ts` or `proxy.ts` appears, if a route sets
`force-dynamic`, or if image optimization is left on.

## What this is not

Production code. Each experiment is scoped to one question and deliberately stops at
the edge of it. The list of things I chose *not* to build is part of every experiment
README.

## About

Denys Sergushkin — Principal Product Designer, 14 years in ERP and AI-enabled B2B
software.

[sergushkin.dev](https://sergushkin.dev) · [LinkedIn](https://linkedin.com/in/sergushkincom) · [Dribbble](https://dribbble.com/sergushkincom)
