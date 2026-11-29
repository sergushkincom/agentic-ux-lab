import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ACTIONS,
  GROUP_ORDER,
  INITIAL_QUEUE,
  approveGroup,
  approvedIds,
  decideException,
  exceptionViews,
  formatMoney,
  groupBlurb,
  leaveGroup,
  membersOf,
  pullOut,
  putBack,
  spendTotal,
  summaryLine,
} from "../src/app/experiments/quiet-approvals/queue.ts";

describe("quiet approvals queue", () => {
  it("holds forty scripted actions with unique ids and arrival times", () => {
    assert.equal(ACTIONS.length, 40);
    assert.equal(new Set(ACTIONS.map((item) => item.id)).size, 40);
    const arrived = ACTIONS.map((item) => item.arrived).sort((a, b) => a - b);
    assert.deepEqual(
      arrived,
      Array.from({ length: 40 }, (_, index) => index + 1),
    );
  });

  it("gives an amount only to spends that can share the money decision", () => {
    for (const item of ACTIONS) {
      const sharesMoney = item.consequence === "costs-money" && item.exception == null;
      assert.equal(item.amount == null, !sharesMoney, item.id);
    }
  });

  it("orders groups by consequence, while the earliest action is reversible", () => {
    const earliest = [...ACTIONS].sort((a, b) => a.arrived - b.arrived)[0];
    assert.equal(earliest?.consequence, "reversible");
    assert.deepEqual(GROUP_ORDER, ["visible", "costs-money", "reversible"]);
    const timed = ACTIONS.filter((item) => item.exception == null).sort(
      (a, b) => a.arrived - b.arrived,
    );
    const firstThree = new Set(timed.slice(0, 3).map((item) => item.consequence));
    assert.ok(firstThree.size > 1);
  });

  it("keeps seeded exceptions out of the group a decision would cover", () => {
    assert.equal(membersOf(ACTIONS, INITIAL_QUEUE, "visible").length, 8);
    assert.equal(membersOf(ACTIONS, INITIAL_QUEUE, "costs-money").length, 10);
    assert.equal(membersOf(ACTIONS, INITIAL_QUEUE, "reversible").length, 18);
    assert.equal(
      membersOf(ACTIONS, INITIAL_QUEUE, "reversible").some((item) => item.id === "delete-list"),
      false,
    );
    assert.equal(exceptionViews(ACTIONS, INITIAL_QUEUE).length, 4);
    assert.equal(summaryLine(ACTIONS, INITIAL_QUEUE), "40 waiting. 36 in 3 groups. 4 pulled out.");
  });

  it("sums the money still in the group", () => {
    const costs = membersOf(ACTIONS, INITIAL_QUEUE, "costs-money");
    assert.equal(spendTotal(costs), 778);
    assert.equal(formatMoney(778), "$778");
    assert.match(groupBlurb("costs-money", costs), /10 spends, \$778 together/);
    const one = { ...costs[0], amount: 17 };
    assert.equal(
      groupBlurb("costs-money", [one]),
      "1 spend, $17 together. One decision covers every amount still in this group.",
    );
    assert.equal(groupBlurb("costs-money", [one], true), "1 spend, $17 together.");
  });

  it("drops a pulled spend from the group decision and from the total", () => {
    const pulled = pullOut(ACTIONS, INITIAL_QUEUE, "tape");
    assert.equal(
      membersOf(ACTIONS, pulled, "costs-money").some((item) => item.id === "tape"),
      false,
    );
    assert.equal(
      exceptionViews(ACTIONS, pulled).some((entry) => entry.item.id === "tape" && entry.pulledByPerson),
      true,
    );
    assert.equal(spendTotal(membersOf(ACTIONS, pulled, "costs-money")), 592);
    assert.equal(summaryLine(ACTIONS, pulled), "40 waiting. 35 in 3 groups. 5 pulled out.");

    const approved = approveGroup(ACTIONS, pulled, "costs-money");
    const covered = approvedIds(ACTIONS, approved);
    assert.equal(covered.includes("tape"), false);
    assert.equal(covered.includes("seals"), true);
    assert.equal(covered.includes("delete-list"), false);
    assert.equal(putBack(ACTIONS, approved, "tape"), approved);
  });

  it("does not let a group decision cover an action that was never in the group", () => {
    assert.equal(pullOut(ACTIONS, INITIAL_QUEUE, "delete-list"), INITIAL_QUEUE);
    assert.equal(decideException(ACTIONS, INITIAL_QUEUE, "tape", "approved"), INITIAL_QUEUE);
    const decided = decideException(ACTIONS, INITIAL_QUEUE, "delete-list", "approved");
    assert.deepEqual(decided.exceptions["delete-list"], "approved");
    assert.equal(decideException(ACTIONS, decided, "delete-list", "left"), decided);
    assert.deepEqual(approvedIds(ACTIONS, decided), ["delete-list"]);
  });

  it("leaves a group unapproved and refuses a second verdict", () => {
    const left = leaveGroup(ACTIONS, INITIAL_QUEUE, "reversible");
    assert.equal(left.groups.reversible, "left");
    assert.deepEqual(approvedIds(ACTIONS, left), []);
    assert.equal(approveGroup(ACTIONS, left, "reversible"), left);
    assert.equal(approveGroup(ACTIONS, INITIAL_QUEUE, "visible") === INITIAL_QUEUE, false);
    assert.equal(INITIAL_QUEUE.groups.visible, undefined);
  });

  it("can settle every group and every exception", () => {
    let state = INITIAL_QUEUE;
    for (const consequence of ["visible", "costs-money", "reversible"] as const) {
      state = approveGroup(ACTIONS, state, consequence);
    }
    for (const id of ["refund-pallet", "email-buyers", "delete-list", "auto-reorder"]) {
      state = decideException(ACTIONS, state, id, "approved");
    }
    assert.equal(summaryLine(ACTIONS, state), "Nothing is waiting.");
    assert.equal(approvedIds(ACTIONS, state).length, 40);
  });
});
