import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DECISIONS,
  INITIAL_QUEUE,
  RUNS,
  approveShared,
  canShareOneYes,
  clicksAlone,
  clicksSaved,
  clicksUsed,
  completionLine,
  decide,
  filterCount,
  formatWait,
  progressLine,
  rankedDecisions,
  riskBreakdown,
  runsOf,
  sharedDecisions,
  singleDecisions,
  singleRunOrder,
  summaryLine,
  undo,
  undoShared,
  waitLine,
} from "../src/app/experiments/approval-triage/queue.ts";

describe("approval triage queue", () => {
  it("holds forty runs with unique ids, each in a known decision", () => {
    assert.equal(RUNS.length, 40);
    assert.equal(new Set(RUNS.map((run) => run.id)).size, 40);
    const ids = new Set(DECISIONS.map((decision) => decision.id));
    for (const run of RUNS) assert.ok(ids.has(run.decision), run.id);
  });

  it("lets one yes cover a group only when it is low risk, reversible and identical", () => {
    for (const decision of DECISIONS) {
      const members = runsOf(RUNS, decision.id);
      const identical = new Set(members.map((run) => run.kind)).size === 1;
      const expected =
        decision.risk === "low" && decision.reversible && identical && members.length > 1;
      assert.equal(canShareOneYes(decision, RUNS), expected, decision.id);
    }
    assert.deepEqual(
      sharedDecisions(DECISIONS, RUNS).map((decision) => decision.id),
      ["description-typo", "invoice-match", "reorder"],
    );
  });

  it("says why every single group cannot share a yes", () => {
    for (const decision of singleDecisions(DECISIONS, RUNS)) {
      assert.ok(decision.why && decision.why.length > 0, decision.id);
    }
  });

  it("refuses a shared yes for a group that does not qualify", () => {
    const next = approveShared(DECISIONS, RUNS, INITIAL_QUEUE, "vendor-bank");
    assert.equal(next, INITIAL_QUEUE);
  });

  it("splits forty into fourteen single runs and twenty-six shared", () => {
    assert.equal(singleRunOrder(DECISIONS, RUNS).length, 14);
    assert.equal(summaryLine(DECISIONS, RUNS, INITIAL_QUEUE),
      "40 runs are waiting for a person. 14 are read one by one. 26 share 3 decisions.");
  });

  it("ranks by risk, then by the longest wait", () => {
    const ranked = rankedDecisions(DECISIONS, RUNS);
    const rank = { high: 0, medium: 1, low: 2 } as const;
    for (let i = 1; i < ranked.length; i += 1) {
      assert.ok(rank[ranked[i - 1].risk] <= rank[ranked[i].risk]);
    }
    assert.equal(ranked[0].id, "vendor-bank");
    // The longest-waiting run overall is a bank change, not a typo.
    const order = singleRunOrder(DECISIONS, RUNS);
    assert.equal(order[0].id, "vb-brightwell");
  });

  it("does not reset waits when a group is approved", () => {
    const next = approveShared(DECISIONS, RUNS, INITIAL_QUEUE, "invoice-match");
    assert.equal(Object.keys(next.verdicts).length, 12);
    assert.match(summaryLine(DECISIONS, RUNS, next), /^28 runs are waiting/);
    assert.match(waitLine(RUNS, next), /oldest has waited 2 days 3 hours/);
    const again = decide(next, "im-21020", "rejected");
    assert.equal(again, next, "a decided run stays decided");
  });

  it("writes waits in plain words", () => {
    assert.equal(formatWait(40), "40 minutes");
    assert.equal(formatWait(60), "1 hour");
    assert.equal(formatWait(190), "3 hours 10 minutes");
    assert.equal(formatWait(1440), "1 day");
    assert.equal(formatWait(3100), "2 days 3 hours");
  });

  it("counts decided and remaining by risk, and undo puts a run back", () => {
    assert.deepEqual(
      riskBreakdown(RUNS, INITIAL_QUEUE).map((tally) => [tally.risk, tally.total]),
      [
        ["high", 5],
        ["medium", 9],
        ["low", 26],
      ],
    );
    assert.equal(progressLine(RUNS, INITIAL_QUEUE), "0 of 40 decided. 40 remaining.");
    assert.equal(filterCount(RUNS, INITIAL_QUEUE, "remaining"), 40);
    assert.equal(filterCount(RUNS, INITIAL_QUEUE, "decided"), 0);

    const one = decide(INITIAL_QUEUE, "vb-brightwell", "approved");
    assert.equal(progressLine(RUNS, one), "1 of 40 decided. 39 remaining.");
    assert.equal(filterCount(RUNS, one, "decided"), 1);
    assert.equal(riskBreakdown(RUNS, one)[0].decided, 1);

    const back = undo(one, "vb-brightwell");
    assert.equal(filterCount(RUNS, back, "remaining"), 40);
    assert.equal(undo(back, "vb-brightwell"), back);
  });

  it("counts the clicks a shared yes saves once the queue is finished", () => {
    let state = INITIAL_QUEUE;
    for (const run of singleRunOrder(DECISIONS, RUNS)) {
      state = decide(state, run.id, "approved");
    }
    for (const decision of sharedDecisions(DECISIONS, RUNS)) {
      state = approveShared(DECISIONS, RUNS, state, decision.id);
    }
    assert.equal(filterCount(RUNS, state, "remaining"), 0);
    assert.equal(clicksAlone(RUNS), 40);
    assert.equal(clicksUsed(DECISIONS, RUNS, state), 17);
    assert.equal(clicksSaved(DECISIONS, RUNS, state), 23);
    assert.equal(
      completionLine(DECISIONS, RUNS, state),
      "All 40 runs are decided. Deciding each run alone would take 40 clicks. This queue took 17. Batch approval saved 23 clicks.",
    );

    const restored = undoShared(RUNS, state, "invoice-match");
    assert.equal(filterCount(RUNS, restored, "remaining"), 12);
    assert.equal(progressLine(RUNS, restored), "28 of 40 decided. 12 remaining.");
  });
});
