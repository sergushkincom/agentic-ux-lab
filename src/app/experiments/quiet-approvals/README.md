# Quiet approvals

**The question:** when many agent actions are waiting, how does a person approve by consequence, with the ones that do not fit pulled out?

Route: `/experiments/quiet-approvals`

![Quiet approvals: the visible-to-others list opens, one action is pulled out, and Approve covers the seven that remain.](../../../../docs/quiet-approvals.gif)

*One button covers the group. Pulling an action out changes the number before the decision.*

## What it is

Forty actions paused on a workshop desk. They are grouped by what an approval would do:
visible to others, costs money, then reversible. One button covers the group. Four actions
are already outside those groups, because they do not share the consequence, and a person
can pull another one out before deciding. The list opens and closes with a CSS transition,
and stays still when reduced motion is on.

The queue is scripted. Nothing is spent or sent.

## Four decisions I'd defend

**1. The group is the decision.**
Opening the list is how you look. The only per-item control in a group is Pull out.
There is no checkbox on each action.

**2. The order is the consequence.**
Visible to others, then costs money, then reversible. Arrival time is ignored. The
earliest action in the script is a filing note, and it does not lead the page.

**3. The number on the button is the contract.**
Pulling an action out changes that number before you decide. The four seeded
exceptions are never part of the number.

**4. Approval stops on this screen.**
The result names what the decision covered, and says nothing was spent or sent.
Show the queue again puts the script back, so the screen can be walked a second time.

## Deliberately not built

A model call · a checkbox on every action · real spend or send · accounts · a policy
that learns from the decision · real company names.

Each of those is a real feature. None of them is required to see whether one decision
per consequence is enough, and whether the odd actions stay visible.

## Running it

```bash
npm run dev
# → http://localhost:3000/experiments/quiet-approvals
```
