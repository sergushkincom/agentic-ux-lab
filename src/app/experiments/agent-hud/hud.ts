/**
 * Scripted strip for the Agent HUD experiment.
 * The idea of one compact strip for several agents, with a waiting
 * request answered in place, comes from
 * https://github.com/jazzenchen/agent-hud-open (Apache-2.0).
 * None of that project's code is used here.
 */

export type AgentStatus = "needs-you" | "working" | "settled";

export type AnswerKind = "approve" | "reply";

export type Choice = {
  label: string;
  continuesAs: string;
};

export type Agent = {
  id: string;
  name: string;
  /** Stable place among agents that share a status. */
  order: number;
  task: string;
  status: AgentStatus;
  /** Minutes since this agent started. */
  elapsedMin: number;
  /** Minutes it has been waiting for a person. */
  waitingMin: number;
  /** Percent of the limit still left, from 0 to 100. */
  limitLeft: number;
  /** Percent points spent per minute while the agent is working. */
  burnPerMin: number;
  ask?: string;
  approve?: Choice;
  reply?: Choice;
};

/** Demo clock. One real second moves an agent by one minute. */
export const DEMO_MINUTES_PER_SECOND = 1;

const STOPPED = "Stopped. The limit is used up.";

export const INITIAL_AGENTS: readonly Agent[] = [
  {
    id: "keel",
    name: "Keel",
    order: 0,
    task: "Counting the inbound crates",
    status: "working",
    elapsedMin: 18,
    waitingMin: 0,
    limitLeft: 62,
    burnPerMin: 0.25,
  },
  {
    id: "mote",
    name: "Mote",
    order: 1,
    task: "The late notice is ready",
    status: "needs-you",
    elapsedMin: 27,
    waitingMin: 6,
    limitLeft: 41,
    burnPerMin: 0.25,
    ask: "Send the late notice to the floor?",
    approve: {
      label: "Approve send",
      continuesAs: "Sending the late notice to the floor",
    },
    reply: {
      label: "Reply: hold it",
      continuesAs: "Holding the late notice until the count is in",
    },
  },
  {
    id: "bramble",
    name: "Bramble",
    order: 2,
    task: "Writing the morning pack note",
    status: "working",
    elapsedMin: 42,
    waitingMin: 0,
    limitLeft: 28,
    burnPerMin: 0.25,
  },
  {
    id: "quill",
    name: "Quill",
    order: 3,
    task: "The north crates have no bay",
    status: "needs-you",
    elapsedMin: 34,
    waitingMin: 11,
    limitLeft: 73,
    burnPerMin: 0.25,
    ask: "Put the north crates in bay A?",
    approve: {
      label: "Approve bay A",
      continuesAs: "Moving the north crates to bay A",
    },
    reply: {
      label: "Reply: bay C",
      continuesAs: "Moving the north crates to bay C",
    },
  },
  {
    id: "wisp",
    name: "Wisp",
    order: 4,
    task: "Checking the night tally",
    status: "working",
    elapsedMin: 7,
    waitingMin: 0,
    limitLeft: 88,
    burnPerMin: 0.25,
  },
  {
    id: "cob",
    name: "Cob",
    order: 5,
    task: "Filed the week list",
    status: "settled",
    elapsedMin: 64,
    waitingMin: 0,
    limitLeft: 15,
    burnPerMin: 0,
  },
];

const STATUS_RANK: Record<AgentStatus, number> = {
  "needs-you": 0,
  working: 1,
  settled: 2,
};

export function freshAgents(): Agent[] {
  return INITIAL_AGENTS.map((agent) => ({ ...agent }));
}

export function sortAgents(agents: readonly Agent[]): Agent[] {
  return [...agents].sort((a, b) => {
    const byStatus = STATUS_RANK[a.status] - STATUS_RANK[b.status];
    if (byStatus !== 0) return byStatus;
    if (a.status === "needs-you" && a.waitingMin !== b.waitingMin) {
      return b.waitingMin - a.waitingMin;
    }
    return a.order - b.order;
  });
}

export function advanceAgents(agents: readonly Agent[], deltaMin: number): Agent[] {
  if (!(deltaMin > 0)) return agents as Agent[];
  if (agents.every((agent) => agent.status === "settled")) return agents as Agent[];
  return agents.map((agent) => stepAgent(agent, deltaMin));
}

function stepAgent(agent: Agent, deltaMin: number): Agent {
  if (agent.status === "settled") return agent;
  const elapsedMin = agent.elapsedMin + deltaMin;
  if (agent.status === "needs-you") {
    return {
      ...agent,
      elapsedMin,
      waitingMin: agent.waitingMin + deltaMin,
    };
  }
  const raw = agent.limitLeft - agent.burnPerMin * deltaMin;
  if (raw <= 0) {
    return {
      ...agent,
      elapsedMin,
      waitingMin: 0,
      limitLeft: 0,
      status: "settled",
      task: STOPPED,
      ask: undefined,
    };
  }
  return { ...agent, elapsedMin, limitLeft: raw };
}

export function answerAgent(
  agents: readonly Agent[],
  id: string,
  kind: AnswerKind,
): Agent[] {
  const index = agents.findIndex((agent) => agent.id === id);
  if (index < 0) return agents as Agent[];
  const agent = agents[index];
  if (!agent || agent.status !== "needs-you") return agents as Agent[];
  const choice = agent[kind];
  if (!choice) return agents as Agent[];
  const next = agents.slice();
  next[index] = {
    ...agent,
    status: "working",
    task: choice.continuesAs,
    ask: undefined,
    waitingMin: 0,
  };
  return next;
}

export function isPristine(agents: readonly Agent[]): boolean {
  return agents.every((agent) => {
    const seed = INITIAL_AGENTS.find((entry) => entry.id === agent.id);
    return seed != null && agent.status === seed.status && agent.task === seed.task;
  });
}

export function summaryLine(agents: readonly Agent[]): string {
  const needs = agents.filter((agent) => agent.status === "needs-you").length;
  const working = agents.filter((agent) => agent.status === "working").length;
  const done = agents.filter((agent) => agent.status === "settled").length;
  const need =
    needs === 0 ? "None need you" : needs === 1 ? "1 needs you" : `${needs} need you`;
  return `${need}. ${working} working. ${done} done.`;
}

export function answeredLine(name: string, kind: AnswerKind, continuesAs: string): string {
  const verb = kind === "approve" ? "Approved" : "Replied";
  return `${verb}. ${name} is working again: ${continuesAs}.`;
}

export function statusLabel(status: AgentStatus): string {
  switch (status) {
    case "needs-you":
      return "Needs you";
    case "working":
      return "Working";
    case "settled":
      return "Done";
  }
}

export function elapsedLabel(minutes: number): string {
  const whole = Math.max(0, Math.floor(minutes));
  const hours = Math.floor(whole / 60);
  const mins = whole % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export function shownPercent(limitLeft: number): number {
  const clamped = Math.min(100, Math.max(0, limitLeft));
  return Math.round(clamped);
}

export function limitLeftLabel(limitLeft: number): string {
  return `${shownPercent(limitLeft)}% left`;
}

export function actionName(agent: Agent, kind: AnswerKind): string {
  const choice = agent[kind];
  if (!choice) return "";
  return `${choice.label}, ${agent.name}`;
}

export function approveButtonId(id: string): string {
  return `hud-approve-${id}`;
}

export function replyButtonId(id: string): string {
  return `hud-reply-${id}`;
}
