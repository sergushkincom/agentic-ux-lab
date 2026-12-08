# Agent HUD

**The question:** when several agents run at once, how do you see which one is waiting for you, and let it continue, without opening each one?

Route: `/experiments/agent-hud`

![Agent HUD: Quill is waiting at the top. Approve bay A sends Quill back to work, and Mote, still waiting, leads the strip.](../../../../docs/agent-hud.gif)

*Quill is waiting, so Quill leads. Approve bay A, and Quill goes back to work on the strip.*

## What it is

A compact strip of six agents on a workshop desk. Each row shows the name, what it is doing, how long it has been going, and how much of its limit is left. An agent that needs a person rises to the top. The one that has been waiting longest leads.

Approve, or send the short reply already written on the button. That row leaves the top, the status becomes Working, and the limit starts to fall again. While an agent is waiting, the limit does not move. The clock is sped up so the change is visible. Nothing is sent anywhere.

The idea of one strip for several agents, with a waiting request answered in place, comes from [Agent HUD](https://github.com/jazzenchen/agent-hud-open) (Apache-2.0). This experiment copies none of that code. The agents, the tasks and the strip are made up for this lab.

## Four decisions I'd defend

**1. Waiting leads.**
The order is who needs a person, then who has been waiting longest. When the agent started does not matter. Quill has been going for less time than Bramble, and Quill still leads, because Quill is waiting.

**2. The strip is the whole decision.**
Name, status, elapsed time, and the share of the limit left. There is no transcript to open and no second page. If the row is not enough, the experiment has failed.

**3. Reply is one click, and the words are on the button.**
Approve sends the ask as it stands. Reply sends the other line, the one printed on the button, so you can see it before you send it. There is no box to type in. Typing would mean leaving the strip.

**4. Continuing is something you can see.**
After the click the row drops back among the ones that are working, the task line changes, and the limit starts to fall. A waiting row holds its limit still. A finished row stays where it stopped.

## Deliberately not built

A model call · a box to type a reply · a transcript · real spend or send · accounts · more than these six agents · real company or product names · a phone or watch layout.

Each of those is a real feature. None of them is required to see whether a strip is enough to notice who is waiting and let that agent continue.

## Running it

```bash
npm run dev
# → http://localhost:3000/experiments/agent-hud
```

[DENYS: anything you'd say differently about the reply sitting on the button]
