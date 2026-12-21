/**
 * Approval triage: forty scripted ERP agent runs, stopped and waiting for a
 * person. Fake companies and numbers throughout. Nothing here is sent or paid.
 */

export type Risk = "high" | "medium" | "low";

export type Verdict = "approved" | "rejected";

export type DecisionId =
  | "vendor-bank"
  | "large-payment"
  | "customer-price"
  | "invoice-mismatch"
  | "new-supplier"
  | "cancel-po"
  | "invoice-match"
  | "reorder"
  | "description-typo";

export type Decision = {
  id: DecisionId;
  /** What a yes actually decides. This is the group name. */
  label: string;
  risk: Risk;
  /** Can a person take the change back after a yes? */
  reversible: boolean;
  /** What a yes does, in one or two short sentences. */
  effect: string;
  /** Why the runs in this group are read one by one. Only on groups that cannot share a yes. */
  why?: string;
  /** Noun for the button on a shared yes: "Approve 12 matches". */
  noun?: { one: string; many: string };
};

export type Run = {
  id: string;
  decision: DecisionId;
  agent: string;
  /** The ERP record the run would change. */
  record: string;
  title: string;
  from: string;
  to: string;
  /** Whole euros, when money is part of the change. */
  amount?: number;
  /**
   * The shape of the change. Runs share a yes only when every run in the
   * group has the same kind.
   */
  kind: string;
  /** Minutes since the run stopped, as of the fixed time below. */
  waitedMin: number;
  /** What is different about this one run. Shown on single runs. */
  note?: string;
};

export type QueueState = {
  verdicts: Readonly<Record<string, Verdict>>;
};

export type QueueFilter = "remaining" | "decided" | "all";

export const QUEUE_FILTERS: readonly QueueFilter[] = ["remaining", "decided", "all"];

export const FILTER_LABEL: Record<QueueFilter, string> = {
  remaining: "Remaining",
  decided: "Decided",
  all: "All",
};

export const INITIAL_QUEUE: QueueState = { verdicts: {} };

/** The page does not run a clock. Every wait is counted to this moment. */
export const AS_OF = "Tuesday 09:00";

export const RISK_RANK: Record<Risk, number> = { high: 0, medium: 1, low: 2 };

export const RISK_LABEL: Record<Risk, string> = {
  high: "High risk",
  medium: "Medium risk",
  low: "Low risk",
};

export const DECISIONS: readonly Decision[] = [
  {
    id: "vendor-bank",
    label: "Change a vendor's bank account",
    risk: "high",
    reversible: false,
    effect: "The next payment run sends this vendor's money to the new account.",
    why: "Money sent to a wrong account is hard to get back. Each change needs a call to a number already on file.",
  },
  {
    id: "large-payment",
    label: "Release a payment above €5,000",
    risk: "high",
    reversible: false,
    effect: "The invoice is paid in Friday's payment run.",
    why: "Each amount is above the €5,000 limit. A person reads each invoice before it is paid.",
  },
  {
    id: "customer-price",
    label: "Raise a customer's price",
    risk: "medium",
    reversible: true,
    effect: "The customer sees the new price on their next order.",
    why: "The rises are different sizes. A yes to 3% is not a yes to 12%.",
  },
  {
    id: "invoice-mismatch",
    label: "Accept an invoice that differs from its order",
    risk: "medium",
    reversible: true,
    effect: "The invoice is matched with the difference, and joins Friday's payment run.",
    why: "Each one differs in its own way. One yes would accept two different problems.",
  },
  {
    id: "new-supplier",
    label: "Order from a supplier never used before",
    risk: "medium",
    reversible: true,
    effect: "A first order goes to a new supplier.",
    why: "This is a new supplier, not a reorder. Someone should look at who they are.",
  },
  {
    id: "cancel-po",
    label: "Cancel a purchase order",
    risk: "medium",
    reversible: false,
    effect: "The supplier is told at once.",
    why: "A cancelled order cannot be reopened, only placed again. The supplier hears about each one.",
  },
  {
    id: "invoice-match",
    label: "Match an invoice to its order",
    risk: "low",
    reversible: true,
    effect:
      "Each invoice moves from Waiting for match to Matched, and joins Friday's payment run. Nothing is paid today. Any of them can be unmatched until Friday.",
    noun: { one: "match", many: "matches" },
  },
  {
    id: "reorder",
    label: "Reorder at minimum stock",
    risk: "low",
    reversible: true,
    effect:
      "Each item is ordered from its usual supplier, at the usual quantity and price. Orders go out at 12:00. Until then each one can be withdrawn.",
    noun: { one: "reorder", many: "reorders" },
  },
  {
    id: "description-typo",
    label: "Fix a typo in an item description",
    risk: "low",
    reversible: true,
    effect:
      "Only the description text changes. Prices, stock and orders stay as they are. The old text is kept and can be put back.",
    noun: { one: "fix", many: "fixes" },
  },
];

const MATCH_KIND = "Status: Waiting for match → Matched. Price and quantity equal the order.";
const REORDER_KIND = "Usual supplier, usual quantity, usual price, under €500.";
const TYPO_KIND = "Description text only.";

export const RUNS: readonly Run[] = [
  // High: vendor bank accounts
  {
    id: "vb-brightwell",
    decision: "vendor-bank",
    agent: "Vendor agent",
    record: "Vendor V-1042",
    title: "Change the bank account for Brightwell Parts",
    from: "Account ending 4410",
    to: "Account ending 0721",
    kind: "Bank account",
    waitedMin: 3100,
    note: "The request came by email. The new bank is in another country.",
  },
  {
    id: "vb-kessler",
    decision: "vendor-bank",
    agent: "Vendor agent",
    record: "Vendor V-1088",
    title: "Change the bank account for Kessler Fasteners",
    from: "Account ending 1187",
    to: "Account ending 5530",
    kind: "Bank account",
    waitedMin: 1570,
    note: "The request came from the vendor portal. The contact name changed last week.",
  },
  {
    id: "vb-lumen",
    decision: "vendor-bank",
    agent: "Vendor agent",
    record: "Vendor V-1123",
    title: "Change the bank account for Lumen Packaging",
    from: "Account ending 9002",
    to: "Account ending 9046",
    kind: "Bank account",
    waitedMin: 190,
    note: "The request came from the vendor portal, from the usual contact.",
  },
  // High: large payments
  {
    id: "lp-orrin",
    decision: "large-payment",
    agent: "Invoice agent",
    record: "INV-20931",
    title: "Pay Orrin Steel for the March coil delivery",
    from: "Held",
    to: "In Friday's payment run",
    amount: 18400,
    kind: "Payment",
    waitedMin: 1450,
    note: "Matched to PO-4390. The largest invoice this month.",
  },
  {
    id: "lp-taverly",
    decision: "large-payment",
    agent: "Invoice agent",
    record: "INV-20977",
    title: "Pay Taverly Logistics for February freight",
    from: "Held",
    to: "In Friday's payment run",
    amount: 9950,
    kind: "Payment",
    waitedMin: 410,
    note: "Matched to PO-4412. Freight was 9% above last month.",
  },
  // Medium: customer prices
  {
    id: "cp-pine",
    decision: "customer-price",
    agent: "Pricing agent",
    record: "Price list PL-Pine Hollow Farms",
    title: "Raise Feed scoop FS-1 for Pine Hollow Farms",
    from: "€6.00",
    to: "€6.72 (+12%)",
    kind: "Price +12%",
    waitedMin: 2950,
    note: "The supplier raised its price by 12%. This passes all of it on.",
  },
  {
    id: "cp-westmere",
    decision: "customer-price",
    agent: "Pricing agent",
    record: "Price list PL-Westmere Labs",
    title: "Raise Glass vial GV-50 for Westmere Labs",
    from: "€0.80",
    to: "€0.85 (+6%)",
    kind: "Price +6%",
    waitedMin: 600,
    note: "Westmere has a fixed price agreement until June.",
  },
  {
    id: "cp-cobalt",
    decision: "customer-price",
    agent: "Pricing agent",
    record: "Price list PL-Cobalt Kitchens",
    title: "Raise Hinge set H-20 for Cobalt Kitchens",
    from: "€4.10",
    to: "€4.22 (+3%)",
    kind: "Price +3%",
    waitedMin: 900,
    note: "The yearly rise in the contract is up to 3%.",
  },
  {
    id: "cp-arden",
    decision: "customer-price",
    agent: "Pricing agent",
    record: "Price list PL-Arden Bikes",
    title: "Raise Brake cable BC-7 for Arden Bikes",
    from: "€2.50",
    to: "€2.60 (+4%)",
    kind: "Price +4%",
    waitedMin: 880,
    note: "Arden's last rise was four months ago.",
  },
  // Medium: invoices that differ
  {
    id: "im-mossgate",
    decision: "invoice-mismatch",
    agent: "Invoice agent",
    record: "INV-21004",
    title: "Accept the Mossgate Plastics invoice at a higher price",
    from: "Order €2,002",
    to: "Invoice €2,086",
    amount: 2086,
    kind: "Price difference",
    waitedMin: 2650,
    note: "The price is 4.2% above the order. The tolerance is 0.5%.",
  },
  {
    id: "im-harbor",
    decision: "invoice-mismatch",
    agent: "Invoice agent",
    record: "INV-21019",
    title: "Accept the Harbor Valve Co. invoice for a short delivery",
    from: "40 of 50 delivered",
    to: "Invoice for 50",
    amount: 1750,
    kind: "Quantity difference",
    waitedMin: 330,
    note: "Ten valves are invoiced but not yet received.",
  },
  // Medium: new supplier
  {
    id: "ns-fenwick",
    decision: "new-supplier",
    agent: "Stock agent",
    record: "Item CT-3",
    title: "Order 200 cable ties CT-3 from Fenwick Tools",
    from: "Usual supplier: out of stock",
    to: "First order with Fenwick Tools",
    amount: 260,
    kind: "New supplier",
    waitedMin: 1380,
    note: "Fenwick Tools has no order history and no signed terms.",
  },
  // Medium: cancellations
  {
    id: "cpo-quill",
    decision: "cancel-po",
    agent: "Purchasing agent",
    record: "PO-4471",
    title: "Cancel the order with Quill & Bolt",
    from: "Open",
    to: "Cancelled",
    amount: 1240,
    kind: "Cancel",
    waitedMin: 720,
    note: "The customer order behind it was cancelled yesterday.",
  },
  {
    id: "cpo-elm",
    decision: "cancel-po",
    agent: "Purchasing agent",
    record: "PO-4502",
    title: "Cancel the order with Elm Row Textiles",
    from: "Open",
    to: "Cancelled",
    amount: 3380,
    kind: "Cancel",
    waitedMin: 95,
    note: "Elm Row has already confirmed and may have started cutting.",
  },
  // Low: invoice matches (12, the same change each time)
  ...(
    [
      ["21020", "Brightwell Parts", 412, 1610],
      ["21022", "Kessler Fasteners", 238, 1490],
      ["21023", "Lumen Packaging", 1104, 1310],
      ["21025", "Orrin Steel", 960, 1140],
      ["21026", "Mossgate Plastics", 377, 980],
      ["21028", "Quill & Bolt", 154, 760],
      ["21029", "Harbor Valve Co.", 1288, 545],
      ["21031", "Elm Row Textiles", 690, 420],
      ["21032", "Taverly Logistics", 845, 300],
      ["21034", "Brightwell Parts", 1020, 185],
      ["21035", "Kessler Fasteners", 640, 90],
      ["21037", "Lumen Packaging", 486, 40],
    ] as const
  ).map(
    ([number, vendor, amount, waitedMin]): Run => ({
      id: `im-${number}`,
      decision: "invoice-match",
      agent: "Invoice agent",
      record: `INV-${number}`,
      title: `Match INV-${number} from ${vendor}`,
      from: "Waiting for match",
      to: "Matched",
      amount,
      kind: MATCH_KIND,
      waitedMin,
    }),
  ),
  // Low: reorders (8)
  ...(
    [
      ["SB-8", "Stainless bolt SB-8", 500, "Kessler Fasteners", 115, 1220],
      ["WS-4", "Washer WS-4", 2000, "Kessler Fasteners", 64, 1080],
      ["CB-12", "Carton CB-12", 300, "Lumen Packaging", 186, 870],
      ["TP-2", "Packing tape TP-2", 120, "Lumen Packaging", 98, 640],
      ["GL-9", "Work gloves GL-9", 80, "Elm Row Textiles", 232, 510],
      ["OR-6", "O-ring OR-6", 1000, "Harbor Valve Co.", 145, 350],
      ["LB-3", "Label roll LB-3", 40, "Lumen Packaging", 76, 160],
      ["HX-5", "Hex key HX-5", 150, "Kessler Fasteners", 89, 55],
    ] as const
  ).map(
    ([code, item, quantity, supplier, amount, waitedMin]): Run => ({
      id: `ro-${code.toLowerCase()}`,
      decision: "reorder",
      agent: "Stock agent",
      record: `Item ${code}`,
      title: `Reorder ${quantity} × ${item} from ${supplier}`,
      from: "Below minimum stock",
      to: `Order for ${quantity}`,
      amount,
      kind: REORDER_KIND,
      waitedMin,
    }),
  ),
  // Low: description typos (6)
  ...(
    [
      ["SB-8", "Stainles steel bolt M8", "Stainless steel bolt M8", 1900],
      ["CB-12", "Carton, dubble wall", "Carton, double wall", 1700],
      ["GL-9", "Work glove, nitrle", "Work glove, nitrile", 1260],
      ["OR-6", "O-ring, viton 6 mm", "O-ring, Viton, 6 mm", 700],
      ["TP-2", "Packing tape 50mm", "Packing tape, 50 mm", 330],
      ["HX-5", "Hex key 5 mm, lenght 90", "Hex key 5 mm, length 90", 70],
    ] as const
  ).map(
    ([code, from, to, waitedMin]): Run => ({
      id: `dt-${code.toLowerCase()}`,
      decision: "description-typo",
      agent: "Catalogue agent",
      record: `Item ${code}`,
      title: `Fix the description of ${code}`,
      from,
      to,
      kind: TYPO_KIND,
      waitedMin,
    }),
  ),
];

/* ── Rules ─────────────────────────────────────────────────────────── */

export function decisionOf(id: DecisionId): Decision {
  const decision = DECISIONS.find((entry) => entry.id === id);
  if (!decision) throw new Error(`unknown decision ${id}`);
  return decision;
}

export function runsOf(runs: readonly Run[], id: DecisionId): Run[] {
  return runs
    .filter((run) => run.decision === id)
    .sort((a, b) => b.waitedMin - a.waitedMin);
}

/**
 * One yes may cover a group only when all three hold: the risk is low, the
 * change can be taken back, and every run makes the same kind of change.
 */
export function canShareOneYes(decision: Decision, runs: readonly Run[]): boolean {
  if (decision.risk !== "low") return false;
  if (!decision.reversible) return false;
  const members = runs.filter((run) => run.decision === decision.id);
  if (members.length < 2) return false;
  return new Set(members.map((run) => run.kind)).size === 1;
}

export function oldestWait(runs: readonly Run[]): number {
  return runs.reduce((max, run) => Math.max(max, run.waitedMin), 0);
}

/**
 * Risk first, then the longest wait. Arrival order alone never leads:
 * a typo fix that has waited longest still sits below a bank change.
 */
export function rankedDecisions(
  decisions: readonly Decision[],
  runs: readonly Run[],
): Decision[] {
  return [...decisions].sort((a, b) => {
    const byRisk = RISK_RANK[a.risk] - RISK_RANK[b.risk];
    if (byRisk !== 0) return byRisk;
    return oldestWait(runsOf(runs, b.id)) - oldestWait(runsOf(runs, a.id));
  });
}

export function singleDecisions(decisions: readonly Decision[], runs: readonly Run[]): Decision[] {
  return rankedDecisions(decisions, runs).filter((decision) => !canShareOneYes(decision, runs));
}

export function sharedDecisions(decisions: readonly Decision[], runs: readonly Run[]): Decision[] {
  return rankedDecisions(decisions, runs).filter((decision) => canShareOneYes(decision, runs));
}

/** Every single run, in reading order: by group rank, then longest wait. */
export function singleRunOrder(decisions: readonly Decision[], runs: readonly Run[]): Run[] {
  return singleDecisions(decisions, runs).flatMap((decision) => runsOf(runs, decision.id));
}

export function decide(state: QueueState, id: string, verdict: Verdict): QueueState {
  if (state.verdicts[id]) return state;
  return { verdicts: { ...state.verdicts, [id]: verdict } };
}

export function approveShared(
  decisions: readonly Decision[],
  runs: readonly Run[],
  state: QueueState,
  id: DecisionId,
): QueueState {
  const decision = decisions.find((entry) => entry.id === id);
  if (!decision || !canShareOneYes(decision, runs)) return state;
  const members = runsOf(runs, id).filter((run) => !state.verdicts[run.id]);
  if (members.length === 0) return state;
  const verdicts = { ...state.verdicts };
  for (const run of members) verdicts[run.id] = "approved";
  return { verdicts };
}

export function waiting(runs: readonly Run[], state: QueueState): Run[] {
  return runs.filter((run) => !state.verdicts[run.id]);
}

export function decidedRuns(runs: readonly Run[], state: QueueState): Run[] {
  return runs.filter((run) => Boolean(state.verdicts[run.id]));
}

export function undo(state: QueueState, id: string): QueueState {
  if (!state.verdicts[id]) return state;
  const verdicts = { ...state.verdicts };
  delete verdicts[id];
  return { verdicts };
}

/** Puts every run in a shared group back to waiting. */
export function undoShared(runs: readonly Run[], state: QueueState, id: DecisionId): QueueState {
  const members = runs.filter((run) => run.decision === id);
  if (members.every((run) => !state.verdicts[run.id])) return state;
  const verdicts = { ...state.verdicts };
  for (const run of members) delete verdicts[run.id];
  return { verdicts };
}

export type RiskTally = {
  risk: Risk;
  decided: number;
  remaining: number;
  total: number;
};

export function riskOf(run: Run): Risk {
  return decisionOf(run.decision).risk;
}

export function riskBreakdown(
  runs: readonly Run[],
  state: QueueState,
): RiskTally[] {
  const risks: Risk[] = ["high", "medium", "low"];
  return risks.map((risk) => {
    const members = runs.filter((run) => riskOf(run) === risk);
    const decided = members.filter((run) => state.verdicts[run.id]).length;
    return { risk, decided, remaining: members.length - decided, total: members.length };
  });
}

export function filterCount(
  runs: readonly Run[],
  state: QueueState,
  filter: QueueFilter,
): number {
  if (filter === "all") return runs.length;
  if (filter === "remaining") return waiting(runs, state).length;
  return decidedRuns(runs, state).length;
}

export function runMatchesFilter(
  state: QueueState,
  id: string,
  filter: QueueFilter,
): boolean {
  const decided = Boolean(state.verdicts[id]);
  if (filter === "all") return true;
  if (filter === "remaining") return !decided;
  return decided;
}

/** One click per run, as if nothing could share a yes. */
export function clicksAlone(runs: readonly Run[]): number {
  return runs.length;
}

/**
 * Clicks this queue actually needs: one per single run, and one yes for each
 * shared group. A finished queue of forty takes seventeen.
 */
export function clicksUsed(
  decisions: readonly Decision[],
  runs: readonly Run[],
  state: QueueState,
): number {
  const singles = singleRunOrder(decisions, runs).filter((run) => state.verdicts[run.id]).length;
  const shared = sharedDecisions(decisions, runs).filter((decision) =>
    runsOf(runs, decision.id).every((run) => Boolean(state.verdicts[run.id])),
  ).length;
  return singles + shared;
}

export function clicksSaved(
  decisions: readonly Decision[],
  runs: readonly Run[],
  state: QueueState,
): number {
  return clicksAlone(runs) - clicksUsed(decisions, runs, state);
}

/* ── Copy ──────────────────────────────────────────────────────────── */

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

/**
 * Honest and plain. Under an hour: minutes. Under a day: hours and minutes.
 * A day or more: days and hours. Never "a while".
 */
export function formatWait(minutes: number): string {
  const total = Math.max(0, Math.round(minutes));
  if (total < 60) return plural(total, "minute", "minutes");
  if (total < 24 * 60) {
    const hours = Math.floor(total / 60);
    const rest = total % 60;
    return rest === 0
      ? plural(hours, "hour", "hours")
      : `${plural(hours, "hour", "hours")} ${plural(rest, "minute", "minutes")}`;
  }
  const days = Math.floor(total / (24 * 60));
  const hours = Math.floor((total % (24 * 60)) / 60);
  return hours === 0
    ? plural(days, "day", "days")
    : `${plural(days, "day", "days")} ${plural(hours, "hour", "hours")}`;
}

export function formatMoney(euros: number): string {
  return `€${euros.toLocaleString("en-US")}`;
}

export function totalAmount(runs: readonly Run[]): number {
  return runs.reduce((sum, run) => sum + (run.amount ?? 0), 0);
}

export function summaryLine(
  decisions: readonly Decision[],
  runs: readonly Run[],
  state: QueueState,
): string {
  const open = waiting(runs, state);
  if (open.length === 0) return `All ${runs.length} runs are decided.`;
  const singles = singleRunOrder(decisions, runs).filter((run) => !state.verdicts[run.id]);
  const shared = sharedDecisions(decisions, runs).filter(
    (decision) => runsOf(open, decision.id).length > 0,
  );
  const sharedCount = shared.reduce((sum, decision) => sum + runsOf(open, decision.id).length, 0);
  const parts = [`${open.length} runs are waiting for a person.`];
  parts.push(`${singles.length} are read one by one.`);
  if (sharedCount > 0) {
    parts.push(`${sharedCount} share ${plural(shared.length, "decision", "decisions")}.`);
  }
  return parts.join(" ");
}

export function waitLine(runs: readonly Run[], state: QueueState): string {
  const open = waiting(runs, state);
  if (open.length === 0) return `Every wait ended with a decision. Times are as of ${AS_OF}.`;
  const overDay = open.filter((run) => run.waitedMin >= 24 * 60).length;
  const dayPart =
    overDay === 0
      ? "None has waited a day."
      : `${overDay} ${overDay === 1 ? "has" : "have"} waited more than a day.`;
  return `The oldest has waited ${formatWait(oldestWait(open))}. ${dayPart} Each wait counts from when the run stopped, as of ${AS_OF}, not from when this page opened.`;
}

export function approveSharedLabel(decision: Decision, count: number): string {
  const noun = decision.noun ?? { one: "run", many: "runs" };
  return `Approve ${plural(count, noun.one, noun.many)}`;
}

export function sharedSettledLine(decision: Decision, runs: readonly Run[]): string {
  const noun = decision.noun ?? { one: "run", many: "runs" };
  return `Approved ${plural(runs.length, noun.one, noun.many)} with one yes. The oldest had waited ${formatWait(oldestWait(runs))}.`;
}

export function runSettledLine(run: Run, verdict: Verdict): string {
  const word = verdict === "approved" ? "Approved" : "Rejected";
  return `${word} after ${formatWait(run.waitedMin)} of waiting.`;
}

export function runStatusLine(run: Run, verdict: Verdict): string {
  const word = verdict === "approved" ? "Approved" : "Rejected";
  return `${word}: ${run.title}. It had waited ${formatWait(run.waitedMin)}.`;
}

export function approveRunName(run: Run): string {
  return `Approve: ${run.title}`;
}

export function rejectRunName(run: Run): string {
  return `Reject: ${run.title}`;
}

export function previewName(decision: Decision, count: number, open: boolean): string {
  return `${open ? "Hide" : "Show"} the ${count} changes: ${decision.label}`;
}

export function previewLabel(count: number, open: boolean): string {
  return `${open ? "Hide" : "Show"} the ${count} changes`;
}

export function progressLine(runs: readonly Run[], state: QueueState): string {
  const done = decidedRuns(runs, state).length;
  const left = runs.length - done;
  if (done === 0) return `0 of ${runs.length} decided. ${left} remaining.`;
  if (left === 0) return `All ${runs.length} decided.`;
  return `${done} of ${runs.length} decided. ${left} remaining.`;
}

export function riskBreakdownLine(tallies: readonly RiskTally[]): string {
  return `${tallies
    .map((tally) => `${RISK_LABEL[tally.risk]} ${tally.decided} of ${tally.total}`)
    .join(". ")}.`;
}

export function progressName(runs: readonly Run[], state: QueueState): string {
  return `${progressLine(runs, state)} ${riskBreakdownLine(riskBreakdown(runs, state))}`;
}

export function completionLine(
  decisions: readonly Decision[],
  runs: readonly Run[],
  state: QueueState,
): string {
  const alone = clicksAlone(runs);
  const used = clicksUsed(decisions, runs, state);
  const saved = alone - used;
  return `All ${runs.length} runs are decided. Deciding each run alone would take ${alone} clicks. This queue took ${used}. Batch approval saved ${saved} clicks.`;
}

export function collapsedRunLine(run: Run, verdict: Verdict): string {
  const word = verdict === "approved" ? "Approved" : "Rejected";
  return `${word} · ${run.title}`;
}

export function undoRunName(run: Run): string {
  return `Undo: ${run.title}`;
}

export function undoSharedName(decision: Decision): string {
  return `Undo: ${decision.label}`;
}

export function emptyFilterLine(filter: QueueFilter, section: "single" | "shared"): string {
  if (filter === "decided") {
    return section === "single"
      ? "No one-by-one runs are decided yet."
      : "No shared decisions are decided yet.";
  }
  if (filter === "remaining") {
    return section === "single"
      ? "No one-by-one runs are remaining."
      : "No shared decisions are remaining.";
  }
  return "No runs in this view.";
}

export function undoRunNote(run: Run): string {
  return `${run.title} is waiting again.`;
}

export function undoSharedNote(decision: Decision): string {
  return `${decision.label} is waiting again.`;
}

export function sharedTotalLine(decision: Decision, runs: readonly Run[]): string | null {
  const total = totalAmount(runs);
  if (total === 0) return null;
  if (decision.id === "invoice-match") {
    return `${formatMoney(total)} in total joins Friday's run.`;
  }
  return `${formatMoney(total)} in total.`;
}

/* ── Ids ───────────────────────────────────────────────────────────── */

export const runApproveId = (id: string) => `triage-approve-${id}`;
export const runSettledId = (id: string) => `triage-settled-${id}`;
export const runUndoId = (id: string) => `triage-undo-${id}`;
export const sharedApproveId = (id: DecisionId) => `triage-shared-${id}`;
export const sharedSettledId = (id: DecisionId) => `triage-shared-settled-${id}`;
export const sharedUndoId = (id: DecisionId) => `triage-shared-undo-${id}`;
export const previewId = (id: DecisionId) => `triage-preview-${id}`;
export const previewButtonId = (id: DecisionId) => `triage-preview-button-${id}`;
export const groupHeadingId = (id: DecisionId) => `triage-group-${id}`;
export const completionId = "triage-complete";
export const filterButtonId = (filter: QueueFilter) => `triage-filter-${filter}`;
