import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { experiments, getAdjacentExperiments } from "../src/lib/experiments.ts";

const internal = experiments.filter((experiment) => !experiment.href);

describe("adjacent experiments", () => {
  it("follows registry order among routes in this app", () => {
    assert.deepEqual(
      internal.map((experiment) => experiment.slug),
      [
        "usage-widget",
        "translation-trust",
        "state-comments",
        "draft-review",
        "quiet-approvals",
        "absence-coverage",
        "sourced-answers",
        "silent-approvals",
        "agent-hud",
        "approval-triage",
      ],
    );

    for (let i = 0; i < internal.length; i += 1) {
      const current = internal[i];
      const { previous, next } = getAdjacentExperiments(current.slug);
      assert.equal(previous?.slug, internal[i - 1]?.slug);
      assert.equal(next?.slug, internal[i + 1]?.slug);
    }
  });

  it("has no previous on the first internal experiment", () => {
    const { previous, next } = getAdjacentExperiments("usage-widget");
    assert.equal(previous, undefined);
    assert.equal(next?.slug, "translation-trust");
  });

  it("has no next on the last internal experiment", () => {
    const { previous, next } = getAdjacentExperiments("approval-triage");
    assert.equal(previous?.slug, "agent-hud");
    assert.equal(next, undefined);
  });

  it("skips external registry rows", () => {
    assert.deepEqual(getAdjacentExperiments("workflow-canvas"), {});
    assert.deepEqual(getAdjacentExperiments("knowledge-atlas"), {});
    assert.equal(getAdjacentExperiments("usage-widget").previous, undefined);
    assert.equal(getAdjacentExperiments("approval-triage").next, undefined);
  });

  it("returns nothing for an unknown slug", () => {
    assert.deepEqual(getAdjacentExperiments("not-an-experiment"), {});
  });
});
