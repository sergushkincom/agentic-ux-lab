# Approval triage

**The question:** when forty agent runs wait for approval, which ones can share one yes, and which ones does a person still read one by one?

Route: `/experiments/approval-triage`

## The problem

One agent run that stops and waits for a person is an honest handoff. Forty of them is a queue. A queue of identical confirms teaches people to click through, and the approval stops meaning anything. The class of problem is to keep each yes worth reading when the volume goes up: decide once where the decisions really are the same, and slow down where they are not.

[Silent approvals](../silent-approvals) and [Quiet approvals](../quiet-approvals) group waiting work by consequence. This one asks a narrower question. When is it safe for one yes to cover many runs, and how honest is the page about how long people have been kept waiting?

## What this screen does

Forty scripted runs in a fake ERP: bank account changes, large payments, price rises, invoices, reorders, catalogue typos. They are grouped by what a yes would decide, not by which agent raised them or when.

The page is in two parts. **Read one by one** comes first: fourteen runs in six decisions, high risk first, then the longest wait. Each group says what a yes does and why a single yes is not enough. **One yes per decision** comes second: twenty-six runs in three decisions. Each group says what a yes changes, the one change every run shares, the total, and a list of every record it touches.

Every run shows how long it has waited. The wait counts from when the run stopped, to a fixed time, not from when the page opened. Approving a group does not make that time shorter: the settled line says how long the oldest had waited.

Nothing is sent, paid or saved.

## Four decisions I'd defend

**1. The group is what a yes decides.**
"Change a vendor's bank account", not "Vendor agent". Two agents can raise the same decision, and one agent can raise very different ones.

**2. One yes needs three things.**
Low risk, the same change every time, and it can be undone. If any one is missing, the group stays one by one. This is a rule in `queue.ts`, not a setting.

**3. The order is risk, then wait.**
A typo fix that has waited longest still sits below a bank change. Inside a risk level, the longest wait leads, so nothing sinks to the bottom for ever.

**4. The wait is not reset.**
The page counts from when each run stopped. The tally says how many have waited more than a day. A decision reports the wait it ended.

## Keyboard

Every control is a native button or link. After a single decision, focus moves to the next run still waiting, in ranked order. After a shared yes, focus lands on the line that says what it covered. Escape closes an open preview and returns to its button. The status line under the tally is announced.

## Deliberately not built

A model call · real spend or send · a policy that learns from your yeses · pulling one run out of a shared group · undo after a decision · a live clock · sorting by arrival · real company names.

Each of those is a real feature. None of them is needed to see whether three plain rules are enough to keep a yes meaningful at forty.

## Running it

```bash
npm run dev
# → http://localhost:3000/experiments/approval-triage
```
