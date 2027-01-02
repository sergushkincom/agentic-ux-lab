export type Experiment = {
  slug: string;
  /** Set only when a source already publishes this number. */
  number?: string;
  title: string;
  question: string;
  /** Absolute URL when the experiment lives in another repo. */
  href?: string;
};

/**
 * Display order is registry order.
 * 01 is workflow-canvas (its own repo; this lab's index starts at 02).
 * knowledge-atlas, keyword-tracker and permission-rings publish no number.
 */
export const experiments: Experiment[] = [
  {
    slug: "workflow-canvas",
    number: "01",
    title: "Workflow canvas",
    question:
      "What does an interface look like when a system is honest about not knowing, and hands the decision back to a person?",
    href: "https://workflow.sergushkin.dev/experiments/workflow-canvas",
  },
  {
    slug: "usage-widget",
    number: "02",
    title: "Usage widget",
    question:
      "When you're spending a finite allowance, what number do you actually need to see?",
  },
  {
    slug: "translation-trust",
    title: "Translation trust",
    question:
      "When a system rewrites what you say, how do you know what it changed?",
  },
  {
    slug: "state-comments",
    title: "State comments",
    question:
      "When someone leaves feedback on a running prototype, how does the next person land on exactly the moment it was about: the step, the open picker and the screen width, not just the page?",
  },
  {
    slug: "draft-review",
    title: "Draft review",
    question:
      "When an assistant writes a draft for you, how do you review it in less time than writing it, change what matters, and still own the result?",
  },
  {
    slug: "quiet-approvals",
    title: "Quiet approvals",
    question:
      "When many agent actions are waiting, how does a person approve by consequence, with the ones that do not fit pulled out?",
  },
  {
    slug: "absence-coverage",
    title: "Absence coverage",
    question:
      "When an assistant covers for you for a week, what was it allowed to do, who decided, and what do you read first on Monday morning?",
  },
  {
    slug: "sourced-answers",
    title: "Sourced answers",
    question:
      "When an assistant answers from your documents, how do you tell a sentence that rests on a source from a confident guess, without reading every source?",
  },
  {
    slug: "silent-approvals",
    title: "Silent approvals",
    question:
      "What does the interface look like when forty flows are waiting for a person instead of one, and a single decision covers every flow that would do the same thing?",
  },
  {
    slug: "agent-hud",
    title: "Agent HUD",
    question:
      "When several agents run at once, how do you see which one is waiting for you, and let it continue, without opening each one?",
  },
  {
    slug: "approval-triage",
    title: "Approval triage",
    question:
      "When forty agent runs wait for approval, which ones can share one yes, and which ones does a person still read one by one?",
  },
  {
    slug: "knowledge-atlas",
    title: "Knowledge Atlas",
    question:
      "What if the way an AI sorted your notes were something you could see, question and overrule, and the AI then left your correction alone?",
    href: "https://atlas.sergushkin.dev",
  },
  {
    slug: "keyword-tracker",
    title: "Keyword Tracker",
    // The keyword-tracker README has no "The question" line. This is that repo's description.
    question:
      "A keyword rank tracker where the table is the chart — a clickable prototype in React and TypeScript.",
    href: "https://keywords.sergushkin.dev",
  },
  {
    slug: "permission-rings",
    title: "Permission rings",
    question:
      "When a scheduling agent can take other people's time, how does a person say how far it may go — without a settings page nobody reads, and without turning every booking into a request?",
    href: "https://permission-rings.sergushkin.dev",
  },
];

/** Internal experiments only. External rows are links, not routes in this app. */
export function getExperiment(slug: string): Experiment | undefined {
  return experiments.find((experiment) => experiment.slug === slug && !experiment.href);
}

/**
 * Neighbours among routes in this app, in registry order.
 * External rows are skipped: they are not pages of this lab, and they have no header.
 */
export function getAdjacentExperiments(slug: string): {
  previous?: Experiment;
  next?: Experiment;
} {
  const internal = experiments.filter((experiment) => !experiment.href);
  const index = internal.findIndex((experiment) => experiment.slug === slug);
  if (index < 0) return {};
  return {
    previous: index > 0 ? internal[index - 1] : undefined,
    next: index < internal.length - 1 ? internal[index + 1] : undefined,
  };
}

/** The external URL when set, otherwise the internal route. */
export function experimentHref(experiment: Experiment): string {
  return experiment.href ?? `/experiments/${experiment.slug}`;
}
