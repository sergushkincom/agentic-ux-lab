import assert from "node:assert/strict";
import {
  experimentHref,
  experiments,
  getAdjacentExperiments,
  getExperiment,
} from "../src/lib/experiments.ts";

const externalSlugs = [
  "workflow-canvas",
  "knowledge-atlas",
  "keyword-tracker",
  "permission-rings",
] as const;

const bySlug = (slug: string) => {
  const experiment = experiments.find((entry) => entry.slug === slug);
  assert.ok(experiment, `missing registry entry ${slug}`);
  return experiment;
};

const workflow = bySlug("workflow-canvas");
const usage = bySlug("usage-widget");

assert.equal(workflow.number, "01");
assert.equal(workflow.href, "https://workflow.sergushkin.dev/experiments/workflow-canvas");
assert.equal(experimentHref(workflow), workflow.href);
assert.equal(getExperiment("workflow-canvas"), undefined);

assert.equal(usage.number, "02");
assert.equal(usage.href, undefined);
assert.equal(experimentHref(usage), "/experiments/usage-widget");
assert.equal(getExperiment("usage-widget")?.slug, "usage-widget");

assert.equal(bySlug("knowledge-atlas").href, "https://atlas.sergushkin.dev");
assert.equal(bySlug("keyword-tracker").href, "https://keywords.sergushkin.dev");
assert.equal(bySlug("permission-rings").href, "https://permission-rings.sergushkin.dev");

for (const slug of externalSlugs) {
  const experiment = bySlug(slug);
  assert.equal(getExperiment(slug), undefined);
  assert.equal(experimentHref(experiment), experiment.href);
  assert.match(experiment.href ?? "", /^https:\/\//);
  if (slug !== "workflow-canvas") {
    assert.equal(experiment.number, undefined);
  }
}

const internal = experiments.filter((experiment) => !experiment.href);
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

assert.equal(getAdjacentExperiments("usage-widget").previous, undefined);
assert.equal(getAdjacentExperiments("usage-widget").next?.slug, "translation-trust");
assert.equal(getAdjacentExperiments("approval-triage").previous?.slug, "agent-hud");
assert.equal(getAdjacentExperiments("approval-triage").next, undefined);
assert.deepEqual(getAdjacentExperiments("workflow-canvas"), {});

console.log("registry checks passed");
