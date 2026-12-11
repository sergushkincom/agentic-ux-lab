export type Consequence = "told" | "paid" | "filed";

export type Verdict = "approved" | "left";

export type WaitingFlow = {
  id: string;
  /** Lower means it reached the desk earlier. The screen never sorts by this. */
  arrived: number;
  title: string;
  detail: string;
  consequence: Consequence;
  /** Whole dollars, only on payments that can share the money decision. */
  amount?: number;
  /** Set when the flow was set aside before the screen opened. */
  aside?: string;
};

export type DeskState = {
  asideIds: readonly string[];
  groups: Partial<Record<Consequence, Verdict>>;
  exceptions: Readonly<Record<string, Verdict>>;
};

export type AsideView = {
  item: WaitingFlow;
  reason: string;
  setAsideByPerson: boolean;
};

/**
 * Sharpest consequence first. A filing note can wait behind a message
 * someone would hear, and behind money.
 */
export const GROUP_ORDER: readonly Consequence[] = ["told", "paid", "filed"];

export const GROUP_LABEL: Record<Consequence, string> = {
  told: "Someone would be told",
  paid: "Money would move",
  filed: "Only the record changes",
};

export const INITIAL_DESK: DeskState = {
  asideIds: [],
  groups: {},
  exceptions: {},
};

export const FLOWS: readonly WaitingFlow[] = [
  {
    id: "clerk-box",
    arrived: 4,
    title: "Tell the evening clerk the box is ready",
    detail: "Evening clerk",
    consequence: "told",
  },
  {
    id: "reader-waiting",
    arrived: 19,
    title: "Tell the front desk a reader is waiting",
    detail: "Front desk",
    consequence: "told",
  },
  {
    id: "map-short",
    arrived: 28,
    title: "Tell the evening clerk the map drawer is short",
    detail: "Evening clerk",
    consequence: "told",
  },
  {
    id: "copier-back",
    arrived: 37,
    title: "Tell the front desk the copier is back",
    detail: "Front desk",
    consequence: "told",
  },
  {
    id: "closing-board",
    arrived: 11,
    title: "Post the new closing hour on the room board",
    detail: "The board inside the room",
    consequence: "told",
  },
  {
    id: "late-return",
    arrived: 23,
    title: "Note the late return on the room board",
    detail: "The board inside the room",
    consequence: "told",
  },
  {
    id: "table-reserved",
    arrived: 33,
    title: "Post that table 3 is reserved this hour",
    detail: "The board inside the room",
    consequence: "told",
  },
  {
    id: "hold-volume",
    arrived: 15,
    title: "Ask the binder to hold volume 4",
    detail: "Bindery bench",
    consequence: "told",
  },
  {
    id: "rush-bind",
    arrived: 30,
    title: "Pay the rush bind on volume 4",
    detail: "Today's repair",
    consequence: "paid",
    amount: 80,
  },
  {
    id: "sleeves",
    arrived: 25,
    title: "Order acid-free sleeves",
    detail: "A pack for the map drawer",
    consequence: "paid",
    amount: 54,
  },
  {
    id: "lamp",
    arrived: 7,
    title: "Order a lamp for table 2",
    detail: "The reading lamp",
    consequence: "paid",
    amount: 46,
  },
  {
    id: "repair-board",
    arrived: 38,
    title: "Order board for the repair bench",
    detail: "Enough for six repairs",
    consequence: "paid",
    amount: 41,
  },
  {
    id: "copier-service",
    arrived: 13,
    title: "Renew the copier service",
    detail: "One more month",
    consequence: "paid",
    amount: 32,
  },
  {
    id: "cotton-tape",
    arrived: 17,
    title: "Buy cotton tape for the bindery",
    detail: "Two rolls",
    consequence: "paid",
    amount: 27,
  },
  {
    id: "courier",
    arrived: 2,
    title: "Pay the courier for the borrowed volume",
    detail: "One trip from the annex",
    consequence: "paid",
    amount: 18,
  },
  {
    id: "overnight",
    arrived: 21,
    title: "Cover the overnight storage fee",
    detail: "One crate in the annex",
    consequence: "paid",
    amount: 15,
  },
  {
    id: "bulb",
    arrived: 34,
    title: "Buy a spare bulb for the map lamp",
    detail: "The spare",
    consequence: "paid",
    amount: 12,
  },
  {
    id: "copy-fee",
    arrived: 40,
    title: "Pay the extra copy fee",
    detail: "Twelve pages over the allowance",
    consequence: "paid",
    amount: 9,
  },
  {
    id: "rename-aid",
    arrived: 3,
    title: "Rename the draft finding aid to spring",
    detail: "The draft stays in the same folder",
    consequence: "filed",
  },
  {
    id: "file-tally",
    arrived: 1,
    title: "File the morning tally under the reading room",
    detail: "Moves a note into a folder",
    consequence: "filed",
  },
  {
    id: "pin-map",
    arrived: 14,
    title: "Pin the room map to the top of the desk",
    detail: "A pin, on this desk",
    consequence: "filed",
  },
  {
    id: "tag-requests",
    arrived: 5,
    title: "Tag three requests as waiting on a volume",
    detail: "A flag on requests already open",
    consequence: "filed",
  },
  {
    id: "move-checklist",
    arrived: 6,
    title: "Move the closing checklist into the desk folder",
    detail: "Same checklist, new folder",
    consequence: "filed",
  },
  {
    id: "mark-photo",
    arrived: 8,
    title: "Mark the repair photo as seen",
    detail: "A flag on the photo",
    consequence: "filed",
  },
  {
    id: "fragile-note",
    arrived: 9,
    title: "Add fragile to the note on volume 4",
    detail: "One word on an internal note",
    consequence: "filed",
  },
  {
    id: "close-duplicate",
    arrived: 10,
    title: "Close the duplicate hold request",
    detail: "The original request stays open",
    consequence: "filed",
  },
  {
    id: "thursday",
    arrived: 12,
    title: "Set a reminder for Thursday morning",
    detail: "A reminder on this desk",
    consequence: "filed",
  },
  {
    id: "archive-tally",
    arrived: 16,
    title: "Archive last month's tally",
    detail: "Moves it out of the working set",
    consequence: "filed",
  },
  {
    id: "labels-done",
    arrived: 18,
    title: "Mark the spine labels as printed",
    detail: "A flag on the print job",
    consequence: "filed",
  },
  {
    id: "returns-note",
    arrived: 20,
    title: "Move the returns note to the side drawer",
    detail: "Same note, other drawer",
    consequence: "filed",
  },
  {
    id: "clear-table",
    arrived: 22,
    title: "Clear the finished flag on the empty table",
    detail: "The table record stays",
    consequence: "filed",
  },
  {
    id: "attach-photo",
    arrived: 24,
    title: "Attach the photo to the volume record",
    detail: "The photo is already in the room",
    consequence: "filed",
  },
  {
    id: "rename-table",
    arrived: 26,
    title: "Rename table 3's note to held for repair",
    detail: "A new title on the same note",
    consequence: "filed",
  },
  {
    id: "file-slip",
    arrived: 29,
    title: "File the handwritten call slip",
    detail: "Paper already on the desk",
    consequence: "filed",
  },
  {
    id: "mark-sleeves",
    arrived: 32,
    title: "Mark the spare-sleeve tally as checked",
    detail: "A flag on the tally",
    consequence: "filed",
  },
  {
    id: "archive-sketch",
    arrived: 36,
    title: "Drop the old room sketch into the archive",
    detail: "Keeps the sketch, out of the working set",
    consequence: "filed",
  },
  {
    id: "email-members",
    arrived: 31,
    title: "Email every member that the hours changed",
    detail: "Would leave the building",
    consequence: "told",
    aside: "This leaves the reading room. The told group stays with people already here.",
  },
  {
    id: "refund-blank",
    arrived: 27,
    title: "Refund a lost book",
    detail: "Amount not filled in",
    consequence: "paid",
    aside: "The amount is blank, so it cannot share the money decision.",
  },
  {
    id: "erase-roll",
    arrived: 35,
    title: "Erase the only copy of the member roll",
    detail: "The only copy of that roll",
    consequence: "filed",
    aside: "The record group can be undone. This removes the only copy.",
  },
  {
    id: "auto-fees",
    arrived: 39,
    title: "Turn on automatic late fees",
    detail: "Would keep charging without asking",
    consequence: "paid",
    aside: "This is not one payment. It would keep charging on its own.",
  },
];

export function approveButtonId(consequence: Consequence): string {
  return `silent-approve-${consequence}`;
}

export function showButtonId(consequence: Consequence): string {
  return `silent-show-${consequence}`;
}

export function asideButtonId(id: string): string {
  return `silent-aside-${id}`;
}

export function headingId(consequence: Consequence): string {
  return `silent-heading-${consequence}`;
}

export function listId(consequence: Consequence): string {
  return `silent-list-${consequence}`;
}

export function exceptionButtonId(id: string): string {
  return `silent-one-${id}`;
}

export function settledGroupId(consequence: Consequence): string {
  return `silent-settled-group-${consequence}`;
}

export function settledItemId(id: string): string {
  return `silent-settled-item-${id}`;
}

export function decisionIndex(consequence: Consequence): string {
  const index = GROUP_ORDER.indexOf(consequence) + 1;
  return index.toString().padStart(2, "0");
}

export function ordinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function flowMeta(item: WaitingFlow): string {
  const when = `${ordinal(item.arrived)} to arrive`;
  if (item.amount == null) return `${when} · ${item.detail}`;
  return `${when} · ${item.detail} · ${formatMoney(item.amount)}`;
}

export function membersOf(
  items: readonly WaitingFlow[],
  state: DeskState,
  consequence: Consequence,
): WaitingFlow[] {
  return items.filter(
    (item) =>
      item.consequence === consequence &&
      item.aside == null &&
      !state.asideIds.includes(item.id),
  );
}

export function asideViews(items: readonly WaitingFlow[], state: DeskState): AsideView[] {
  const seeded = items
    .filter((item) => item.aside != null)
    .map((item) => ({
      item,
      reason: item.aside ?? "",
      setAsideByPerson: false,
    }));
  const pulled = state.asideIds.flatMap((id) => {
    const item = items.find((entry) => entry.id === id);
    if (!item || item.aside != null) return [];
    return [
      {
        item,
        reason: "You set this aside, so the group decision does not cover it.",
        setAsideByPerson: true,
      },
    ];
  });
  // A flow just set aside leads the tray, so the exception is in front of the ones that started there.
  return [...pulled, ...seeded];
}

export function spendTotal(group: readonly WaitingFlow[]): number {
  return group.reduce((sum, item) => sum + (item.amount ?? 0), 0);
}

export function groupBlurb(
  consequence: Consequence,
  group: readonly WaitingFlow[],
  decided = false,
): string {
  if (group.length === 0) return "Nothing left in this group.";
  switch (consequence) {
    case "told":
      return group.length === 1
        ? "Someone already in the reading room would hear this. It stays in the building."
        : "People already in the reading room would hear these. None of them leave the building.";
    case "paid": {
      const noun = group.length === 1 ? "payment" : "payments";
      const total = `${group.length} ${noun}, ${formatMoney(spendTotal(group))} together.`;
      return decided ? total : `${total} One decision covers every amount still in this group.`;
    }
    case "filed":
      return group.length === 1
        ? "A filing change on this desk. It can be undone."
        : "Filing, renaming, and flags on this desk. Each one can be undone.";
  }
}

export function approveLabel(count: number): string {
  return count === 1 ? "Approve this flow" : `Approve these ${count}`;
}

export function approveName(consequence: Consequence, count: number): string {
  return `${approveLabel(count)}. ${GROUP_LABEL[consequence]}.`;
}

export function leaveLabel(): string {
  return "Leave waiting";
}

export function leaveName(consequence: Consequence): string {
  return `Leave waiting. ${GROUP_LABEL[consequence]}.`;
}

export function showLabel(count: number, open: boolean): string {
  if (open) return "Hide the slips";
  return count === 1 ? "Show the slip" : `Show the ${count} slips`;
}

export function showName(consequence: Consequence, count: number, open: boolean): string {
  return `${showLabel(count, open)}. ${GROUP_LABEL[consequence]}.`;
}

export function asideLabel(title: string): string {
  return `Set aside: ${title}`;
}

export function oneApproveLabel(title: string): string {
  return `Approve this one: ${title}`;
}

export function oneLeaveLabel(title: string): string {
  return `Leave this one: ${title}`;
}

export function putBackLabel(title: string): string {
  return `Put back: ${title}`;
}

export function shareLabel(consequence: Consequence): string {
  return `Does not share: ${GROUP_LABEL[consequence]}`;
}

export function settledLine(
  consequence: Consequence,
  verdict: Verdict,
  group: readonly WaitingFlow[],
): string {
  if (verdict === "left") {
    return `Left waiting. No flow under ${GROUP_LABEL[consequence]} was approved.`;
  }
  const count = group.length;
  const noun = count === 1 ? "flow" : "flows";
  const scope =
    consequence === "paid"
      ? `${count} ${noun}, ${formatMoney(spendTotal(group))} together`
      : `${count} ${noun}`;
  return `Approved ${scope}. This screen stopped there. Nothing was sent or spent.`;
}

export function exceptionSettledLine(verdict: Verdict, title: string): string {
  if (verdict === "left") return `Left this one waiting: ${title}.`;
  return `Approved this one: ${title}. This screen stopped there. Nothing was sent or spent.`;
}

export function asideNote(title: string): string {
  return `Set aside: ${title}. The group decision will not cover it.`;
}

export function putBackNote(title: string): string {
  return `Put back: ${title}. It shares the group decision again.`;
}

export function summaryLine(items: readonly WaitingFlow[], state: DeskState): string {
  const grouped = GROUP_ORDER.reduce((sum, consequence) => {
    if (state.groups[consequence]) return sum;
    return sum + membersOf(items, state, consequence).length;
  }, 0);
  const aside = asideViews(items, state).filter(
    (entry) => state.exceptions[entry.item.id] == null,
  ).length;
  const waiting = grouped + aside;
  if (waiting === 0) return "Nothing is waiting.";
  if (grouped === 0) return `${waiting} waiting. ${aside} set aside.`;
  const groups = GROUP_ORDER.filter(
    (consequence) =>
      state.groups[consequence] == null && membersOf(items, state, consequence).length > 0,
  ).length;
  const decisionWord = groups === 1 ? "decision" : "decisions";
  return `${waiting} waiting. ${grouped} share ${groups} ${decisionWord}. ${aside} set aside.`;
}

export function isPristine(state: DeskState): boolean {
  return (
    state.asideIds.length === 0 &&
    Object.keys(state.groups).length === 0 &&
    Object.keys(state.exceptions).length === 0
  );
}

export function approveGroup(
  items: readonly WaitingFlow[],
  state: DeskState,
  consequence: Consequence,
): DeskState {
  if (state.groups[consequence]) return state;
  if (membersOf(items, state, consequence).length === 0) return state;
  return { ...state, groups: { ...state.groups, [consequence]: "approved" } };
}

export function leaveGroup(
  items: readonly WaitingFlow[],
  state: DeskState,
  consequence: Consequence,
): DeskState {
  if (state.groups[consequence]) return state;
  if (membersOf(items, state, consequence).length === 0) return state;
  return { ...state, groups: { ...state.groups, [consequence]: "left" } };
}

export function setAside(
  items: readonly WaitingFlow[],
  state: DeskState,
  id: string,
): DeskState {
  const item = items.find((entry) => entry.id === id);
  if (!item || item.aside != null) return state;
  if (state.groups[item.consequence]) return state;
  if (state.asideIds.includes(id)) return state;
  return { ...state, asideIds: [...state.asideIds, id] };
}

export function putBack(items: readonly WaitingFlow[], state: DeskState, id: string): DeskState {
  const item = items.find((entry) => entry.id === id);
  if (!item || item.aside != null) return state;
  if (state.groups[item.consequence]) return state;
  if (state.exceptions[id]) return state;
  if (!state.asideIds.includes(id)) return state;
  return { ...state, asideIds: state.asideIds.filter((entry) => entry !== id) };
}

export function decideException(
  items: readonly WaitingFlow[],
  state: DeskState,
  id: string,
  verdict: Verdict,
): DeskState {
  const listed = asideViews(items, state).some((entry) => entry.item.id === id);
  if (!listed || state.exceptions[id]) return state;
  return { ...state, exceptions: { ...state.exceptions, [id]: verdict } };
}

export function approvedIds(items: readonly WaitingFlow[], state: DeskState): string[] {
  const fromGroups = GROUP_ORDER.flatMap((consequence) =>
    state.groups[consequence] === "approved"
      ? membersOf(items, state, consequence).map((item) => item.id)
      : [],
  );
  const fromExceptions = asideViews(items, state)
    .filter((entry) => state.exceptions[entry.item.id] === "approved")
    .map((entry) => entry.item.id);
  return [...fromGroups, ...fromExceptions];
}

/* ---- The same flows as a plain queue ---- */

/**
 * The same forty flows, the way a plain queue would show them: arrival order,
 * one identical confirm each. This view is read-only. It is the problem the
 * desk answers, so nothing here can approve anything.
 */

export type QueueRow = {
  item: WaitingFlow;
  /** 1-based place in the queue. */
  position: number;
};

export type DigestLine = {
  key: string;
  text: string;
  /** True for a flow that should never have shared a yes with the rest. */
  misfit: boolean;
};

export const QUEUE_PROMPT = "Needs your confirmation";

export function queueOrder(items: readonly WaitingFlow[]): QueueRow[] {
  return [...items]
    .sort((a, b) => a.arrived - b.arrived)
    .map((item, index) => ({ item, position: index + 1 }));
}

export function misfits(items: readonly WaitingFlow[]): QueueRow[] {
  return queueOrder(items).filter((row) => row.item.aside != null);
}

/**
 * The plain count of the problem: how many confirms, how many of them should
 * not share a yes, and how many yeses a person has given before the first of
 * those arrives.
 */
export function queueHeadline(items: readonly WaitingFlow[]): string {
  const total = items.length;
  const odd = misfits(items);
  if (odd.length === 0) {
    return `As a queue, this is ${total} identical confirms.`;
  }
  const first = odd[0];
  const before = first.position - 1;
  const yeses = before === 1 ? "1 yes" : `${before} yeses`;
  return `As a queue, this is ${total} identical confirms. ${odd.length} of them should not share a yes. The first of those is ${ordinal(first.position)} in line, after ${yeses}.`;
}

const GROUP_DIGEST: Record<Consequence, (group: readonly WaitingFlow[]) => string> = {
  told: (group) =>
    group.length === 1
      ? "1 message to someone already in the reading room"
      : `${group.length} messages to people already in the reading room`,
  paid: (group) =>
    `${group.length} ${group.length === 1 ? "payment" : "payments"}, ${formatMoney(spendTotal(group))} together`,
  filed: (group) =>
    group.length === 1
      ? "1 filing change that can be undone"
      : `${group.length} filing changes that can be undone`,
};

/**
 * What a yes on every card, in arrival order, would add up to. Group lines
 * come first, then each flow that does not fit, with its place in line and
 * the reason it was set aside on the desk.
 */
export function clickThroughDigest(items: readonly WaitingFlow[]): DigestLine[] {
  const grouped = GROUP_ORDER.flatMap((consequence) => {
    const group = membersOf(items, INITIAL_DESK, consequence);
    if (group.length === 0) return [];
    return [{ key: consequence, text: GROUP_DIGEST[consequence](group), misfit: false }];
  });
  const odd = misfits(items).map((row) => ({
    key: row.item.id,
    text: `${row.item.title} (${ordinal(row.position)} in line). ${row.item.aside}`,
    misfit: true,
  }));
  return [...grouped, ...odd];
}

export function queueToggleLabel(count: number, open: boolean): string {
  return open ? "Hide the queue" : `Show the ${count} as they arrived`;
}
