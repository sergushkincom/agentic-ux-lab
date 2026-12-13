# State comments

**The question:** when someone leaves feedback on a running prototype, how does the next person land on *exactly* the moment it was about: the step, the open picker and the screen width, not just the page?

Route: `/experiments/state-comments`

![State comments: opening the note about the clipped picker puts the frame on step 2, the time picker open, at 360 px. The last time chip is cut off.](../../../../docs/state-comments.gif)

*Opening that note puts the frame back on step 2, with the picker open, at 360 px. The last time chip is still cut off.*

## What it is

A small 3-step "Book a meeting" prototype with a side comments panel. Every comment stores
the exact UI state (`step`, `picker`, and frame width) in addition to text, and each comment
can restore that state on click.

The route is intentionally local-first: URL state for shareability, `localStorage` for
persistence, and no backend. The time row is wider than a 360 px frame, so the seeded
note about the clipped picker is true when you open it.

## The class of problem

A comment that names a page still leaves the next person to rebuild the moment.
What was open, which step, and how wide the screen was are part of the note, or
the note is about a different screen than the one they open. The same miss shows
up in a design critique, a bug report, and a support reply.

This prototype keeps that moment on the comment. The frame width, the step, and
whether the picker is open travel with the words, in the list and in the link.

[DENYS: what I'd test next]

## Decisions I'd defend

**1. The state is first-class, not metadata.**
The panel shows each comment's state as a readable chip (`Step 2 · picker open · 360 px`)
because the value of the comment is inseparable from where in the flow it was made.

**2. The URL is the transport format.**
`?step=2&picker=open&w=360` is compact enough to inspect and robust enough to restore.
The prototype updates it with `replaceState`, so state changes stay shareable without
polluting browser history.

**3. Width is explicit and reproducible on desktop.**
A segmented control (320/360/768/1280) sets the prototype frame width directly. The point is
to recreate mobile breakpoints while reviewing on a larger screen.

**4. Resolved comments stay visible until filtered.**
Resolved items are greyed out in place, so context is preserved. A hide-resolved toggle lets
reviewers narrow focus without erasing history. When that filter hides every comment, the
panel shows an empty state: an icon, one line, and Show resolved, which turns the filter off.
A comment just added opens into the list (height and opacity) and a short highlight fades.
Both stay still when reduced motion is on. The arrival and the empty state follow an idea
from [Plannotator](https://github.com/backnotprop/plannotator) (Apache-2.0). The code is written
for this lab.

**5. A link can point at one comment, not only at a frame.**
`?step=2&picker=open&w=360&c=seed-picker-clip-360` opens the frame *and* selects that
comment: a full accent ring, "In the link", and the list scrolls it into view. `?c=` alone is
enough, because the comment's own state wins over the rest of the link. Copy link includes
`c`. When you move the frame away from the comment's state, `c` leaves the URL, so a link never
points at a comment while showing a different screen. Comments live in each browser's
`localStorage`, so a link to a comment this browser doesn't have still opens the frame and says
the note itself isn't saved here.

**6. On a phone the comments are a bottom sheet, not a long scroll below the frame.**
Below 880 px the panel becomes a bar at the bottom ("Comments · 2 open", or the linked
comment's text). The bar opens a native `<dialog>` with `showModal()`: everything behind it is
inert, focus lands on the "Comments" heading, Esc or a tap on the backdrop closes it and focus
returns to the bar. Choosing a comment closes the sheet so you see the frame it restored. If the
window grows past the breakpoint, the sheet closes and the side panel is back.

The mobile sheet and the `?c=` link are ported from an earlier prototype of this experiment.
Its keyboard month calendar was left out on purpose: this flow's step 2 asks only for a
time, and a date would add a fourth dimension to every comment and link without making
the clipped-picker note any truer.

## Deliberately not built

A date picker · real multi-user sync · a snapshot of the chosen person and time stored with the comment ·
turning a resolved comment into a test · auth · backend storage · design review threads ·
notifications · automated screenshot capture.

## Running it

```bash
npm run dev
# → http://localhost:3000/experiments/state-comments
```
