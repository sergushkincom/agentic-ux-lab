export type NoticeNote = {
  id: string;
  title: string;
  body: string;
};

/**
 * Two to four notes per internal experiment. Each id matches a
 * `data-notice` mark on a real control or region in that screen.
 */
export const NOTICE_NOTES: Record<string, readonly NoticeNote[]> = {
  "usage-widget": [
    {
      id: "usage-time",
      title: "Time, not percent",
      body: "The widget leads with time. “51m left” means the allowance lasts until the reset. “18m early” means it runs out first.",
    },
    {
      id: "usage-percent",
      title: "Percent stays secondary",
      body: "The percent is still on the widget, as a smaller number. It cannot say whether you will run out before the window resets.",
    },
    {
      id: "usage-effort",
      title: "Effort is a lever",
      body: "Effort sits in the widget because it changes the burn rate. Medium to High can flip a model from time left to time early.",
    },
    {
      id: "usage-advisory",
      title: "The advisory states, it does not nudge",
      body: "On the large size, when High would run out and Medium would last, one flat line says so. There is no button.",
    },
  ],
  "translation-trust": [
    {
      id: "translation-marks",
      title: "The rewrite is the page",
      body: "A mark sits on a softened line, a left-out cause, or an unsure sentence. Open a mark to restore or correct it.",
    },
    {
      id: "translation-count",
      title: "How many are still open",
      body: "The count above the note says how many marks are still open, so a shift is easy to scan without a diff.",
    },
    {
      id: "translation-original",
      title: "The original stays one click away",
      body: "Show original puts your words under the rewrite. The draft stays put, and only an explicit control changes what would go.",
    },
    {
      id: "translation-send",
      title: "Send is a stop",
      body: "Send does not leave this screen. The result says Not sent and quotes the exact words that would have gone.",
    },
  ],
  "state-comments": [
    {
      id: "comments-chip",
      title: "The state is on the note",
      body: "Each comment shows the step, whether the picker is open, and the frame width, because that moment is part of the note.",
    },
    {
      id: "comments-restore",
      title: "Opening a note puts the frame back",
      body: "A click restores that step, picker and width. The seeded note about the clipped picker lands at 360 px with the picker open.",
    },
    {
      id: "comments-width",
      title: "Width is a control",
      body: "320, 360, 768 and 1280 px recreate mobile breakpoints while you review on a larger screen.",
    },
    {
      id: "comments-frame",
      title: "The frame is the prototype",
      body: "The time row is wider than a 360 px frame. At that width the last time chip is cut off, which is what the seeded note is about.",
    },
  ],
  "draft-review": [
    {
      id: "draft-marks",
      title: "A decision, not a paragraph",
      body: "Each decision is marked in the draft with a line and a number. You review those choices, not the writing around them.",
    },
    {
      id: "draft-decisions",
      title: "The count is the review",
      body: "The line above the draft says how many decisions there are, how many the assistant is unsure about, and how many you have looked at.",
    },
    {
      id: "draft-sure",
      title: "Doubts cannot be kept in bulk",
      body: "Keep the ones I’m sure about leaves the doubts open. There is no Keep all.",
    },
    {
      id: "draft-send",
      title: "Send waits for the doubts",
      body: "The reply cannot go while a doubt is still open. After a send, the screen says which parts you looked at.",
    },
  ],
  "quiet-approvals": [
    {
      id: "quiet-groups",
      title: "The order is the consequence",
      body: "Actions are grouped by what an approval would do: visible to others, then costs money, then reversible. Arrival time is ignored.",
    },
    {
      id: "quiet-approve",
      title: "The number on the button is the contract",
      body: "One button covers the group. Pulling an action out changes that number before you decide.",
    },
    {
      id: "quiet-show",
      title: "Opening the list is how you look",
      body: "There is no checkbox on each action. Inside a group, the only per-item control is Pull out.",
    },
    {
      id: "quiet-pulled",
      title: "The ones that do not fit stay out",
      body: "Four actions start outside the groups, because they do not share a consequence. Each one is its own decision.",
    },
  ],
  "absence-coverage": [
    {
      id: "absence-days",
      title: "Friday, then Monday",
      body: "Friday is the plan. Monday is the same fourteen requests after that plan has run, so a change on Friday shows up as a different Monday.",
    },
    {
      id: "absence-may",
      title: "What it may do",
      body: "On Friday you set what the assistant may do in your name: answer from your notes, move your meetings, pass a message to its owner.",
    },
    {
      id: "absence-rule",
      title: "One limit is not a setting",
      body: "It never promises a price, a date or a yes in your name. That line sits on the Friday screen without a switch.",
    },
    {
      id: "absence-waiting",
      title: "Monday starts with what waits",
      body: "The first line is three counts, and the waiting items are open. A stop says who decided, and what the other person heard.",
    },
  ],
  "sourced-answers": [
    {
      id: "sourced-ask",
      title: "Three scripted questions",
      body: "One answer mixes all three marks. One rests on an old guideline and adds a guess. One finds nothing and says so.",
    },
    {
      id: "sourced-marks",
      title: "The mark sits on the sentence",
      body: "Every sentence says whether a document states it, it was worked out from more than one passage, or it has no source.",
    },
    {
      id: "sourced-combined",
      title: "Worked out is its own mark",
      body: "The €200 line is not a quote and not a guess. Opening it shows both passages, and the sum that makes €200.",
    },
    {
      id: "sourced-unsure",
      title: "Doubts come before the action",
      body: "Before you act on this lists documents that disagree, guesses, old sources, how the question was read, and what was not found.",
    },
  ],
  "silent-approvals": [
    {
      id: "silent-groups",
      title: "The order is the consequence",
      body: "Flows are grouped by what a yes would do: someone would be told, then money would move, then only the record changes.",
    },
    {
      id: "silent-slips",
      title: "The pile is the group",
      body: "The slip-edges show how many still sit in the group. Each slip still shows when it arrived. That time does not set the order.",
    },
    {
      id: "silent-approve",
      title: "The number on the button is the contract",
      body: "One button covers the group. Setting a flow aside changes that number before you decide.",
    },
    {
      id: "silent-aside",
      title: "The ones that do not fit stay aside",
      body: "Four flows start set aside, because they do not share a consequence. Each one is its own decision.",
    },
  ],
  "agent-hud": [
    {
      id: "hud-waiting",
      title: "Waiting leads",
      body: "An agent that needs a person rises to the top. The one that has been waiting longest leads, even if another started earlier.",
    },
    {
      id: "hud-reply",
      title: "Reply is one click",
      body: "Approve sends the ask as it stands. Reply sends the other line, the one printed on the button. There is no box to type in.",
    },
    {
      id: "hud-limit",
      title: "A waiting row holds its limit",
      body: "While an agent is waiting, the limit does not move. After the click the row goes back to work and the limit starts to fall.",
    },
    {
      id: "hud-strip",
      title: "The strip is the whole decision",
      body: "Name, status, elapsed time, and the share of the limit left. There is no transcript to open and no second page.",
    },
  ],
  "approval-triage": [
    {
      id: "triage-progress",
      title: "How much of the queue is decided",
      body: "The bar at the top shows progress split by high, medium and low risk. Remaining, Decided and All switch the list.",
    },
    {
      id: "triage-wait",
      title: "The wait is not reset",
      body: "Every run shows how long it has waited, counted from when the run stopped. Approving a group does not make that time shorter.",
    },
    {
      id: "triage-single",
      title: "Read one by one comes first",
      body: "High risk first, then the longest wait. Each group says what a yes does and why a single yes is not enough.",
    },
    {
      id: "triage-shared",
      title: "One yes needs three things",
      body: "A shared yes covers a group only when the risk is low, the change is the same every time, and it can be undone.",
    },
  ],
};

export function notesFor(slug: string): readonly NoticeNote[] {
  return NOTICE_NOTES[slug] ?? [];
}
