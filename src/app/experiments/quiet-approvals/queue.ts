export type Consequence = "reversible" | "costs-money" | "visible";

export type Verdict = "approved" | "left";

export type WaitingAction = {
  id: string;
  /** Lower means it reached the desk earlier. The screen never sorts by this. */
  arrived: number;
  title: string;
  detail: string;
  consequence: Consequence;
  /** Whole dollars, only on spends that can share the money decision. */
  amount?: number;
  /** Set when the action was pulled out before the screen opened. */
  exception?: string;
};

export type QueueState = {
  pulledIds: readonly string[];
  groups: Partial<Record<Consequence, Verdict>>;
  exceptions: Readonly<Record<string, Verdict>>;
};

export type ExceptionView = {
  item: WaitingAction;
  reason: string;
  pulledByPerson: boolean;
};

/**
 * Sharpest consequence first. A filing note can wait behind a note other
 * people would see, and behind money.
 */
export const GROUP_ORDER: readonly Consequence[] = ["visible", "costs-money", "reversible"];

export const GROUP_LABEL: Record<Consequence, string> = {
  visible: "Visible to others",
  "costs-money": "Costs money",
  reversible: "Reversible",
};

export const INITIAL_QUEUE: QueueState = {
  pulledIds: [],
  groups: {},
  exceptions: {},
};

export const ACTIONS: readonly WaitingAction[] = [
  {
    id: "delay-note",
    arrived: 4,
    title: "Send the delay note to the receiving desk",
    detail: "Receiving desk",
    consequence: "visible",
  },
  {
    id: "shift-board",
    arrived: 11,
    title: "Post the shift change on the floor board",
    detail: "Afternoon crew",
    consequence: "visible",
  },
  {
    id: "recount-invite",
    arrived: 15,
    title: "Invite the afternoon crew to the recount",
    detail: "People already on today's shift",
    consequence: "visible",
  },
  {
    id: "short-crate",
    arrived: 19,
    title: "Tell the packing lead the crate is short two units",
    detail: "Packing lead",
    consequence: "visible",
  },
  {
    id: "pickup-hours",
    arrived: 23,
    title: "Post the updated pickup hours",
    detail: "Floor board",
    consequence: "visible",
  },
  {
    id: "inspection-summary",
    arrived: 28,
    title: "Send the inspection summary to the dock lead",
    detail: "Dock lead",
    consequence: "visible",
  },
  {
    id: "bay-closed",
    arrived: 33,
    title: "Post that bay 2 is closed this afternoon",
    detail: "Floor board",
    consequence: "visible",
  },
  {
    id: "gate-code",
    arrived: 37,
    title: "Tell the yard lead the gate code changed",
    detail: "Yard lead",
    consequence: "visible",
  },
  {
    id: "tape",
    arrived: 2,
    title: "Reorder packing tape",
    detail: "Six cartons for the packing bench",
    consequence: "costs-money",
    amount: 186,
  },
  {
    id: "courier",
    arrived: 7,
    title: "Approve the courier surcharge",
    detail: "One extra stop on today's run",
    consequence: "costs-money",
    amount: 42,
  },
  {
    id: "seals",
    arrived: 13,
    title: "Buy replacement seals",
    detail: "A box for the glass run",
    consequence: "costs-money",
    amount: 64,
  },
  {
    id: "rush",
    arrived: 17,
    title: "Pay the rush fee on the north lane",
    detail: "Today's late departure",
    consequence: "costs-money",
    amount: 120,
  },
  {
    id: "printer",
    arrived: 21,
    title: "Renew the label-printer service",
    detail: "The bench printer, one more month",
    consequence: "costs-money",
    amount: 28,
  },
  {
    id: "battery",
    arrived: 25,
    title: "Order a spare pallet-jack battery",
    detail: "The spare for bay 1",
    consequence: "costs-money",
    amount: 210,
  },
  {
    id: "overnight",
    arrived: 30,
    title: "Cover the overnight hold",
    detail: "One pallet staying at the depot",
    consequence: "costs-money",
    amount: 35,
  },
  {
    id: "guards",
    arrived: 34,
    title: "Buy corner guards for the glass run",
    detail: "Enough for twelve crates",
    consequence: "costs-money",
    amount: 54,
  },
  {
    id: "reweigh",
    arrived: 38,
    title: "Pay the reweigh difference",
    detail: "Crate 14 came in heavy",
    consequence: "costs-money",
    amount: 17,
  },
  {
    id: "blank-labels",
    arrived: 40,
    title: "Order blank labels",
    detail: "Two rolls for the bench",
    consequence: "costs-money",
    amount: 22,
  },
  {
    id: "file-count",
    arrived: 1,
    title: "File the morning count under inbound",
    detail: "Moves a note into a folder",
    consequence: "reversible",
  },
  {
    id: "rename-list",
    arrived: 3,
    title: "Rename the draft packing list to week 12",
    detail: "The draft stays in the same folder",
    consequence: "reversible",
  },
  {
    id: "tag-tickets",
    arrived: 5,
    title: "Tag three tickets as waiting on parts",
    detail: "A flag on tickets already open",
    consequence: "reversible",
  },
  {
    id: "move-checklist",
    arrived: 6,
    title: "Move the checklist into the warehouse folder",
    detail: "Same checklist, new folder",
    consequence: "reversible",
  },
  {
    id: "review-photo",
    arrived: 8,
    title: "Mark the inspection photo as reviewed",
    detail: "A flag on the photo",
    consequence: "reversible",
  },
  {
    id: "fragile-note",
    arrived: 9,
    title: "Add fragile to the note on crate 14",
    detail: "One word on an internal note",
    consequence: "reversible",
  },
  {
    id: "duplicate-request",
    arrived: 10,
    title: "Close the duplicate stock request",
    detail: "The original request stays open",
    consequence: "reversible",
  },
  {
    id: "thursday-reminder",
    arrived: 12,
    title: "Set a reminder for Thursday morning",
    detail: "A reminder on this desk",
    consequence: "reversible",
  },
  {
    id: "pin-map",
    arrived: 14,
    title: "Pin the lane map to the top of the desk",
    detail: "A pin, on this desk",
    consequence: "reversible",
  },
  {
    id: "archive-count",
    arrived: 16,
    title: "Archive last month's count sheet",
    detail: "Moves it out of the working set",
    consequence: "reversible",
  },
  {
    id: "labels-printed",
    arrived: 18,
    title: "Mark the pallet labels as printed",
    detail: "A flag on the print job",
    consequence: "reversible",
  },
  {
    id: "returns-note",
    arrived: 20,
    title: "Move the returns note to the side drawer",
    detail: "Same note, other drawer",
    consequence: "reversible",
  },
  {
    id: "clear-bay",
    arrived: 22,
    title: "Clear the finished flag on the empty bay",
    detail: "The bay record stays",
    consequence: "reversible",
  },
  {
    id: "attach-photo",
    arrived: 24,
    title: "Attach the photo to the crate record",
    detail: "The photo is already in the workshop",
    consequence: "reversible",
  },
  {
    id: "held-recount",
    arrived: 26,
    title: "Rename bay 3's note to held for recount",
    detail: "A new title on the same note",
    consequence: "reversible",
  },
  {
    id: "driver-slip",
    arrived: 29,
    title: "File the handwritten yard slip",
    detail: "Paper already on the desk",
    consequence: "reversible",
  },
  {
    id: "seal-tally",
    arrived: 32,
    title: "Mark the spare-seal tally as checked",
    detail: "A flag on the tally",
    consequence: "reversible",
  },
  {
    id: "route-sketch",
    arrived: 36,
    title: "Drop the old route sketch into the archive",
    detail: "Keeps the sketch, out of the working set",
    consequence: "reversible",
  },
  {
    id: "refund-pallet",
    arrived: 27,
    title: "Refund the whole pallet",
    detail: "Crate 14, amount not filled in",
    consequence: "costs-money",
    exception: "The amount is blank, so it cannot share the money decision.",
  },
  {
    id: "email-buyers",
    arrived: 31,
    title: "Email the delay to every open order",
    detail: "Would go out to buyers",
    consequence: "visible",
    exception: "This leaves the workshop. The visible group stays inside.",
  },
  {
    id: "delete-list",
    arrived: 35,
    title: "Delete the week-12 packing list",
    detail: "The only copy of that list",
    consequence: "reversible",
    exception: "The reversible group can be undone. This removes the only copy.",
  },
  {
    id: "auto-reorder",
    arrived: 39,
    title: "Turn on automatic reordering for tape",
    detail: "Would keep ordering without asking",
    consequence: "costs-money",
    exception: "This is not one spend. It would keep ordering on its own.",
  },
];

export function approveButtonId(consequence: Consequence): string {
  return `quiet-approve-${consequence}`;
}

export function showButtonId(consequence: Consequence): string {
  return `quiet-show-${consequence}`;
}

export function pullButtonId(id: string): string {
  return `quiet-pull-${id}`;
}

export function headingId(consequence: Consequence): string {
  return `quiet-heading-${consequence}`;
}

export function listId(consequence: Consequence): string {
  return `quiet-list-${consequence}`;
}

export function exceptionButtonId(id: string): string {
  return `quiet-exception-${id}`;
}

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function itemMeta(item: WaitingAction): string {
  if (item.amount == null) return item.detail;
  return `${item.detail} · ${formatMoney(item.amount)}`;
}

export function membersOf(
  items: readonly WaitingAction[],
  state: QueueState,
  consequence: Consequence,
): WaitingAction[] {
  return items.filter(
    (item) =>
      item.consequence === consequence &&
      item.exception == null &&
      !state.pulledIds.includes(item.id),
  );
}

export function exceptionViews(
  items: readonly WaitingAction[],
  state: QueueState,
): ExceptionView[] {
  const seeded = items
    .filter((item) => item.exception != null)
    .map((item) => ({
      item,
      reason: item.exception ?? "",
      pulledByPerson: false,
    }));
  const pulled = state.pulledIds.flatMap((id) => {
    const item = items.find((entry) => entry.id === id);
    if (!item || item.exception != null) return [];
    return [
      {
        item,
        reason: "You pulled this out, so the group decision does not cover it.",
        pulledByPerson: true,
      },
    ];
  });
  return [...seeded, ...pulled];
}

export function spendTotal(group: readonly WaitingAction[]): number {
  return group.reduce((sum, item) => sum + (item.amount ?? 0), 0);
}

export function groupBlurb(
  consequence: Consequence,
  group: readonly WaitingAction[],
  decided = false,
): string {
  if (group.length === 0) return "Nothing left in this group.";
  switch (consequence) {
    case "visible":
      return group.length === 1
        ? "Someone in the workshop would see this. It stays inside the workshop."
        : "People in the workshop would see these. None of them leave the workshop.";
    case "costs-money": {
      const noun = group.length === 1 ? "spend" : "spends";
      const total = `${group.length} ${noun}, ${formatMoney(spendTotal(group))} together.`;
      return decided ? total : `${total} One decision covers every amount still in this group.`;
    }
    case "reversible":
      return "Filing, renaming, and flags inside the workshop. Each one can be undone.";
  }
}

function noun(consequence: Consequence, count: number): string {
  switch (consequence) {
    case "reversible":
      return count === 1 ? "reversible action" : "reversible actions";
    case "costs-money":
      return count === 1 ? "spend" : "spends";
    case "visible":
      return count === 1 ? "visible action" : "visible actions";
  }
}

export function approveLabel(consequence: Consequence, count: number): string {
  return `Approve ${count} ${noun(consequence, count)}`;
}

export function leaveLabel(consequence: Consequence): string {
  return `Leave ${GROUP_LABEL[consequence].toLowerCase()} waiting`;
}

export function showLabel(consequence: Consequence, open: boolean): string {
  const name = GROUP_LABEL[consequence].toLowerCase();
  return open ? `Hide ${name}` : `Show ${name}`;
}

export function pullLabel(title: string): string {
  return `Pull out ${title}`;
}

export function exceptionApproveLabel(title: string): string {
  return `Approve this: ${title}`;
}

export function exceptionLeaveLabel(title: string): string {
  return `Leave this waiting: ${title}`;
}

export function putBackLabel(title: string): string {
  return `Put back ${title}`;
}

export function fromGroupLabel(consequence: Consequence): string {
  return `From ${GROUP_LABEL[consequence].toLowerCase()}`;
}

export function settledLine(
  consequence: Consequence,
  verdict: Verdict,
  group: readonly WaitingAction[],
): string {
  if (verdict === "left") {
    return `Left waiting. Nothing in ${GROUP_LABEL[consequence].toLowerCase()} was approved.`;
  }
  const count = group.length;
  const actions = count === 1 ? "action" : "actions";
  const scope =
    consequence === "costs-money"
      ? `${count} ${actions}, ${formatMoney(spendTotal(group))} together`
      : `${count} ${actions}`;
  return `Approved ${scope}. This screen stopped there. Nothing was spent or sent.`;
}

export function exceptionSettledLine(verdict: Verdict, title: string): string {
  if (verdict === "left") return `Left waiting: ${title}. This one was not approved.`;
  return `Approved: ${title}. This screen stopped there. Nothing was spent or sent.`;
}

export function pulledNote(title: string): string {
  return `Pulled out ${title}. The group decision will not cover it.`;
}

export function putBackNote(title: string): string {
  return `Put back ${title}. It is in the group again.`;
}

export function summaryLine(items: readonly WaitingAction[], state: QueueState): string {
  const grouped = GROUP_ORDER.reduce((sum, consequence) => {
    if (state.groups[consequence]) return sum;
    return sum + membersOf(items, state, consequence).length;
  }, 0);
  const pulled = exceptionViews(items, state).filter(
    (entry) => state.exceptions[entry.item.id] == null,
  ).length;
  const waiting = grouped + pulled;
  if (waiting === 0) return "Nothing is waiting.";
  if (grouped === 0) return `${waiting} waiting. ${pulled} pulled out.`;
  const groups = GROUP_ORDER.filter(
    (consequence) =>
      state.groups[consequence] == null && membersOf(items, state, consequence).length > 0,
  ).length;
  const groupWord = groups === 1 ? "group" : "groups";
  return `${waiting} waiting. ${grouped} in ${groups} ${groupWord}. ${pulled} pulled out.`;
}

export function isPristine(state: QueueState): boolean {
  return (
    state.pulledIds.length === 0 &&
    Object.keys(state.groups).length === 0 &&
    Object.keys(state.exceptions).length === 0
  );
}

export function approveGroup(
  items: readonly WaitingAction[],
  state: QueueState,
  consequence: Consequence,
): QueueState {
  if (state.groups[consequence]) return state;
  if (membersOf(items, state, consequence).length === 0) return state;
  return { ...state, groups: { ...state.groups, [consequence]: "approved" } };
}

export function leaveGroup(
  items: readonly WaitingAction[],
  state: QueueState,
  consequence: Consequence,
): QueueState {
  if (state.groups[consequence]) return state;
  if (membersOf(items, state, consequence).length === 0) return state;
  return { ...state, groups: { ...state.groups, [consequence]: "left" } };
}

export function pullOut(
  items: readonly WaitingAction[],
  state: QueueState,
  id: string,
): QueueState {
  const item = items.find((entry) => entry.id === id);
  if (!item || item.exception != null) return state;
  if (state.groups[item.consequence]) return state;
  if (state.pulledIds.includes(id)) return state;
  return { ...state, pulledIds: [...state.pulledIds, id] };
}

export function putBack(items: readonly WaitingAction[], state: QueueState, id: string): QueueState {
  const item = items.find((entry) => entry.id === id);
  if (!item || item.exception != null) return state;
  if (state.groups[item.consequence]) return state;
  if (state.exceptions[id]) return state;
  if (!state.pulledIds.includes(id)) return state;
  return { ...state, pulledIds: state.pulledIds.filter((entry) => entry !== id) };
}

export function decideException(
  items: readonly WaitingAction[],
  state: QueueState,
  id: string,
  verdict: Verdict,
): QueueState {
  const listed = exceptionViews(items, state).some((entry) => entry.item.id === id);
  if (!listed || state.exceptions[id]) return state;
  return { ...state, exceptions: { ...state.exceptions, [id]: verdict } };
}

export function approvedIds(items: readonly WaitingAction[], state: QueueState): string[] {
  const fromGroups = GROUP_ORDER.flatMap((consequence) =>
    state.groups[consequence] === "approved"
      ? membersOf(items, state, consequence).map((item) => item.id)
      : [],
  );
  const fromExceptions = exceptionViews(items, state)
    .filter((entry) => state.exceptions[entry.item.id] === "approved")
    .map((entry) => entry.item.id);
  return [...fromGroups, ...fromExceptions];
}

