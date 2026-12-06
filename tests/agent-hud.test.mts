import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  INITIAL_AGENTS,
  advanceAgents,
  answerAgent,
  answeredLine,
  elapsedLabel,
  freshAgents,
  isPristine,
  limitLeftLabel,
  shownPercent,
  sortAgents,
  summaryLine,
} from "../src/app/experiments/agent-hud/hud.ts";

const ids = (agents: readonly { id: string }[]) => agents.map((agent) => agent.id);

describe("agent hud strip", () => {
  it("puts the longest wait at the top, ahead of agents that have been going longer", () => {
    const quill = INITIAL_AGENTS.find((agent) => agent.id === "quill");
    const bramble = INITIAL_AGENTS.find((agent) => agent.id === "bramble");
    assert.ok(quill && bramble);
    assert.ok(quill.elapsedMin < bramble.elapsedMin);
    assert.equal(quill.status, "needs-you");
    assert.deepEqual(ids(sortAgents(INITIAL_AGENTS)), [
      "quill",
      "mote",
      "keel",
      "bramble",
      "wisp",
      "cob",
    ]);
    assert.equal(summaryLine(INITIAL_AGENTS), "2 need you. 3 working. 1 done.");
  });

  it("holds the limit still while an agent waits, and spends it while one works", () => {
    const next = advanceAgents(freshAgents(), 4);
    const mote = next.find((agent) => agent.id === "mote");
    const keel = next.find((agent) => agent.id === "keel");
    const cob = next.find((agent) => agent.id === "cob");
    assert.ok(mote && keel && cob);
    assert.equal(mote.status, "needs-you");
    assert.equal(mote.limitLeft, 41);
    assert.equal(mote.waitingMin, 10);
    assert.equal(mote.elapsedMin, 31);
    assert.equal(keel.limitLeft, 61);
    assert.equal(keel.elapsedMin, 22);
    assert.equal(cob.limitLeft, 15);
    assert.equal(cob.elapsedMin, 64);
    assert.equal(cob.task, "Filed the week list");
  });

  it("stops an agent when the limit is used up", () => {
    const next = advanceAgents(freshAgents(), 200);
    const bramble = next.find((agent) => agent.id === "bramble");
    const mote = next.find((agent) => agent.id === "mote");
    assert.ok(bramble && mote);
    assert.equal(bramble.status, "settled");
    assert.equal(bramble.limitLeft, 0);
    assert.equal(bramble.task, "Stopped. The limit is used up.");
    assert.equal(mote.status, "needs-you");
    assert.equal(mote.limitLeft, 41);
  });

  it("sends an agent back to work, then lets the limit fall", () => {
    const approved = answerAgent(freshAgents(), "quill", "approve");
    const quill = approved.find((agent) => agent.id === "quill");
    assert.ok(quill);
    assert.equal(quill.status, "working");
    assert.equal(quill.task, "Moving the north crates to bay A");
    assert.equal(quill.waitingMin, 0);
    assert.equal(quill.ask, undefined);
    assert.deepEqual(ids(sortAgents(approved)), [
      "mote",
      "keel",
      "bramble",
      "quill",
      "wisp",
      "cob",
    ]);
    assert.equal(summaryLine(approved), "1 needs you. 4 working. 1 done.");
    const both = answerAgent(approved, "mote", "reply");
    assert.equal(summaryLine(both), "None need you. 5 working. 1 done.");
    assert.equal(
      answeredLine("Quill", "approve", quill.task),
      "Approved. Quill is working again: Moving the north crates to bay A.",
    );

    const later = advanceAgents(approved, 4);
    assert.equal(later.find((agent) => agent.id === "quill")?.limitLeft, 72);
    assert.equal(isPristine(approved), false);
    assert.equal(isPristine(freshAgents()), true);
  });

  it("uses the reply's own line, and ignores a second answer", () => {
    const replied = answerAgent(freshAgents(), "mote", "reply");
    const mote = replied.find((agent) => agent.id === "mote");
    assert.equal(mote?.task, "Holding the late notice until the count is in");
    assert.equal(
      answeredLine("Mote", "reply", mote?.task ?? ""),
      "Replied. Mote is working again: Holding the late notice until the count is in.",
    );
    const again = answerAgent(replied, "mote", "approve");
    assert.equal(again, replied);
    const working = freshAgents();
    assert.equal(answerAgent(working, "keel", "approve"), working);
  });

  it("formats elapsed time and the share of the limit left", () => {
    assert.equal(elapsedLabel(7), "7m");
    assert.equal(elapsedLabel(60), "1h");
    assert.equal(elapsedLabel(64), "1h 4m");
    assert.equal(elapsedLabel(90.9), "1h 30m");
    assert.equal(shownPercent(72.6), 73);
    assert.equal(shownPercent(-3), 0);
    assert.equal(shownPercent(140), 100);
    assert.equal(limitLeftLabel(73), "73% left");
    assert.equal(limitLeftLabel(0), "0% left");
  });
});

describe("agent hud motion", () => {
  const css = readFileSync(
    new URL("../src/app/experiments/agent-hud/hud-motion.module.css", import.meta.url),
    "utf8",
  );
  const reduce = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));

  it("eases the limit share when motion is allowed", () => {
    assert.match(css, /\.fill\s*\{[^}]*transition:\s*width/);
  });

  it("keeps the limit share and the waiting mark still when reduced motion is on", () => {
    assert.match(reduce, /\.fill\s*\{[^}]*transition:\s*none/);
    assert.match(reduce, /animation:\s*none/);
  });
});
