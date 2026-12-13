# Silent approvals

**The question:** what does the interface look like when forty flows are waiting for a person instead of one, and a single decision covers every flow that would do the same thing?

Route: `/experiments/silent-approvals`

![Silent approvals: the slips for someone who would be told open, one flow is set aside, and Approve covers the seven that remain.](../../../../docs/silent-approvals.gif)

*The slips open, one flow is set aside, and one yes covers the seven that remain.*

## The problem

One paused step, waiting for a person, is an honest handoff. Forty of them, each with its own confirm, is a queue. People learn to click through, and the request for a decision becomes a gesture. The class of problem is to group the waiting work by what a yes would do, decide once for that group, and keep the ones that do not fit outside that decision.

[DENYS: what I'd test next]

## What this screen does

Forty flows on a reading-room desk. They are grouped by what a yes would do: someone would be told, money would move, then only the record changes. One button covers the group. Four flows are already set aside, because they do not share that consequence, and a person can set another one aside before deciding. Each slip still shows when it arrived. That time does not set the order.

Above the desk, the same forty sit as a plain queue: arrival order, one identical "Needs your confirmation" card each. It starts closed, with one line of counts: forty confirms, four that should not share a yes, and the first of those is 27th in line, after 26 yeses. Opened, it first adds up what a yes on every card would do (eight messages, ten payments for $334, eighteen filing changes, and the four set-aside flows, each with its place in line and the reason the desk gives). Then it lists the forty. The queue is read only. Its Confirm marks are drawn, not buttons.

The pile of slip-edges thins when a flow leaves the group. Opening the slips eases the list open. Both stay on the final state when reduced motion is on. Nothing is sent or spent.

## Five decisions I'd defend

**1. The group is the decision.**
Opening the slips is how you look. The only per-flow control inside a group is Set aside. There is no confirm on each flow.

**2. The order is the consequence.**
Someone would be told, then money, then the record. The earliest flow is a filing note, and it does not lead the page.

**3. The number on the button is the contract.**
Setting a flow aside changes that number before you decide. The four that start set aside are never part of the number.

**4. A yes stops on this screen.**
The line names what the decision covered, and says nothing was sent or spent. Show the queue again puts the script back.

**5. The problem stays on the page, and it cannot be used.**
The arrival-order queue is shown so the desk has something to be measured against. Its totals come from the same data and rules as the desk, so the two cannot disagree. It has no confirm buttons, because a working one-by-one queue next to the desk would be the habit the desk is trying to break.

## Keyboard

Every control is a native button. Show the 40 as they arrived opens the queue; the list scrolls with the arrow keys once focused. Escape inside the queue closes it and returns focus to its button, without touching the desk. Escape with slips open closes them and returns focus to Show the slips. Reduced motion opens and closes both at once.

## Deliberately not built

A model call · a confirm on every flow · real spend or send · accounts · a policy that learns from the decision · sorting the desk by arrival (the queue above it is arrival order, read only) · risk levels and wait times, which [Approval triage](../approval-triage) covers · real company names.

Each of those is a real feature. None of them is required to see whether one decision per consequence is enough, and whether the odd flows stay visible.

## Running it

```bash
npm run dev
# → http://localhost:3000/experiments/silent-approvals
```
