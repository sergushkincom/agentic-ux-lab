import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  FLOWS,
  QUEUE_PROMPT,
  clickThroughDigest,
  misfits,
  queueHeadline,
  queueOrder,
  GROUP_ORDER,
  INITIAL_DESK,
  approveGroup,
  approvedIds,
  asideViews,
  decideException,
  formatMoney,
  groupBlurb,
  leaveGroup,
  membersOf,
  putBack,
  setAside,
  spendTotal,
  summaryLine,
} from "../src/app/experiments/silent-approvals/flows.ts";
import {
  STACK_LINES,
  edgeScaleX,
  edgeVisibility,
  visibleEdges,
} from "../src/app/experiments/silent-approvals/stack.ts";

describe("silent approvals desk", () => {
  it("holds forty scripted flows with unique ids and arrival times", () => {
    assert.equal(FLOWS.length, 40);
    assert.equal(new Set(FLOWS.map((item) => item.id)).size, 40);
    const arrived = FLOWS.map((item) => item.arrived).sort((a, b) => a - b);
    assert.deepEqual(
      arrived,
      Array.from({ length: 40 }, (_, index) => index + 1),
    );
  });

  it("gives an amount only to payments that can share the money decision", () => {
    for (const item of FLOWS) {
      const sharesMoney = item.consequence === "paid" && item.aside == null;
      assert.equal(item.amount == null, !sharesMoney, item.id);
    }
  });

  it("orders groups by consequence, while the earliest flow is a filing note", () => {
    const earliest = [...FLOWS].sort((a, b) => a.arrived - b.arrived)[0];
    assert.equal(earliest?.id, "file-tally");
    assert.equal(earliest?.consequence, "filed");
    assert.deepEqual(GROUP_ORDER, ["told", "paid", "filed"]);
    assert.notEqual(GROUP_ORDER[0], earliest?.consequence);

    const told = membersOf(FLOWS, INITIAL_DESK, "told").map((item) => item.arrived);
    assert.notDeepEqual(
      told,
      [...told].sort((a, b) => a - b),
    );
    const timed = FLOWS.filter((item) => item.aside == null).sort((a, b) => a.arrived - b.arrived);
    const firstThree = new Set(timed.slice(0, 3).map((item) => item.consequence));
    assert.ok(firstThree.size > 1);
  });

  it("keeps seeded exceptions out of the group a decision would cover", () => {
    assert.equal(membersOf(FLOWS, INITIAL_DESK, "told").length, 8);
    assert.equal(membersOf(FLOWS, INITIAL_DESK, "paid").length, 10);
    assert.equal(membersOf(FLOWS, INITIAL_DESK, "filed").length, 18);
    assert.equal(
      membersOf(FLOWS, INITIAL_DESK, "filed").some((item) => item.id === "erase-roll"),
      false,
    );
    assert.equal(asideViews(FLOWS, INITIAL_DESK).length, 4);
    assert.equal(
      summaryLine(FLOWS, INITIAL_DESK),
      "40 waiting. 36 share 3 decisions. 4 set aside.",
    );
  });

  it("sums the money still in the group", () => {
    const paid = membersOf(FLOWS, INITIAL_DESK, "paid");
    assert.equal(spendTotal(paid), 334);
    assert.equal(formatMoney(334), "$334");
    assert.match(groupBlurb("paid", paid), /10 payments, \$334 together/);
    const one = paid[0];
    assert.ok(one);
    assert.equal(
      groupBlurb("paid", [one]),
      `1 payment, ${formatMoney(one.amount ?? 0)} together. One decision covers every amount still in this group.`,
    );
    assert.equal(
      groupBlurb("paid", [one], true),
      `1 payment, ${formatMoney(one.amount ?? 0)} together.`,
    );
  });

  it("drops a set-aside payment from the group decision and from the total", () => {
    const aside = setAside(FLOWS, INITIAL_DESK, "rush-bind");
    assert.equal(
      membersOf(FLOWS, aside, "paid").some((item) => item.id === "rush-bind"),
      false,
    );
    assert.equal(spendTotal(membersOf(FLOWS, aside, "paid")), 254);
    const decided = approveGroup(FLOWS, aside, "paid");
    assert.equal(approvedIds(FLOWS, decided).includes("rush-bind"), false);
    assert.equal(approvedIds(FLOWS, decided).includes("refund-blank"), false);
    assert.equal(approvedIds(FLOWS, decided).length, 9);
    assert.equal(setAside(FLOWS, decided, "lamp"), decided);
  });

  it("does not let a group decision cover a flow that started set aside", () => {
    const decided = approveGroup(FLOWS, INITIAL_DESK, "told");
    assert.equal(approvedIds(FLOWS, decided).includes("email-members"), false);
    assert.equal(approvedIds(FLOWS, decided).length, 8);
    const again = approveGroup(FLOWS, decided, "told");
    assert.equal(again, decided);
    const one = decideException(FLOWS, decided, "email-members", "approved");
    assert.deepEqual(approvedIds(FLOWS, one).slice(-1), ["email-members"]);
    assert.equal(decideException(FLOWS, one, "email-members", "left"), one);
  });

  it("puts a flow back into the group until that group is decided", () => {
    const aside = setAside(FLOWS, INITIAL_DESK, "file-tally");
    assert.equal(membersOf(FLOWS, aside, "filed").length, 17);
    const restored = putBack(FLOWS, aside, "file-tally");
    assert.equal(membersOf(FLOWS, restored, "filed").some((item) => item.id === "file-tally"), true);
    const left = leaveGroup(FLOWS, aside, "filed");
    assert.equal(putBack(FLOWS, left, "file-tally"), left);
    assert.equal(setAside(FLOWS, INITIAL_DESK, "erase-roll"), INITIAL_DESK);
  });
});

describe("paper stack", () => {
  it("keeps the edge count inside a fixed slot", () => {
    assert.equal(visibleEdges(0), 0);
    assert.equal(visibleEdges(10), 10);
    assert.equal(visibleEdges(40), STACK_LINES);
    assert.equal(edgeVisibility(9, 8), 1);
    assert.equal(edgeVisibility(9, 9), 0);
    assert.ok(Math.abs(edgeVisibility(8.5, 8) - 0.5) < 1e-9);
    assert.equal(edgeScaleX(0), 0.62);
    assert.equal(edgeScaleX(1), 1);
  });
});

describe("silent approvals, the same flows as a queue", () => {
  it("orders the queue by arrival, all forty, numbered from 1", () => {
    const rows = queueOrder(FLOWS);
    assert.equal(rows.length, 40);
    assert.equal(rows[0].item.id, "file-tally");
    assert.deepEqual(
      rows.map((row) => row.position),
      Array.from({ length: 40 }, (_, index) => index + 1),
    );
    for (let i = 1; i < rows.length; i += 1) {
      assert.ok(rows[i - 1].item.arrived < rows[i].item.arrived);
    }
    assert.equal(QUEUE_PROMPT, "Needs your confirmation");
  });

  it("finds the four flows the desk sets aside, in arrival order", () => {
    assert.deepEqual(
      misfits(FLOWS).map((row) => [row.item.id, row.position]),
      [
        ["refund-blank", 27],
        ["email-members", 31],
        ["erase-roll", 35],
        ["auto-fees", 39],
      ],
    );
  });

  it("states the problem as plain counts", () => {
    assert.equal(
      queueHeadline(FLOWS),
      "As a queue, this is 40 identical confirms. 4 of them should not share a yes. The first of those is 27th in line, after 26 yeses.",
    );
    const none = FLOWS.filter((item) => item.aside == null);
    assert.equal(queueHeadline(none), "As a queue, this is 36 identical confirms.");
  });

  it("adds up what a yes on every card would do, with the same totals as the desk", () => {
    const digest = clickThroughDigest(FLOWS);
    assert.deepEqual(
      digest.filter((line) => !line.misfit).map((line) => line.text),
      [
        "8 messages to people already in the reading room",
        `10 payments, ${formatMoney(spendTotal(membersOf(FLOWS, INITIAL_DESK, "paid")))} together`,
        "18 filing changes that can be undone",
      ],
    );
    assert.equal(digest[1].text, "10 payments, $334 together");
    const odd = digest.filter((line) => line.misfit);
    assert.equal(odd.length, 4);
    assert.equal(
      odd[2].text,
      "Erase the only copy of the member roll (35th in line). The record group can be undone. This removes the only copy.",
    );
  });
});
