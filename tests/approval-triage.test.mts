import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DECISIONS,
  INITIAL_QUEUE,
  RUNS,
  approveShared,
  canShareOneYes,
  decide,
  formatWait,
  rankedDecisions,
  runsOf,
  sharedDecisions,
  singleDecisions,
  singleRunOrder,
  summaryLine,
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
});
