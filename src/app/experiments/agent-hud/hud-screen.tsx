"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import styles from "./hud-motion.module.css";
import {
  DEMO_MINUTES_PER_SECOND,
  actionName,
  advanceAgents,
  answerAgent,
  answeredLine,
  approveButtonId,
  elapsedLabel,
  freshAgents,
  isPristine,
  limitLeftLabel,
  replyButtonId,
  shownPercent,
  sortAgents,
  statusLabel,
  summaryLine,
  type Agent,
  type AnswerKind,
} from "./hud";

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";

const approveButton = `rounded-full bg-[var(--fg)] px-3 py-1.5 text-left text-sm font-medium text-[var(--bg)] ${focus}`;

const replyButton = `rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-left text-sm text-[var(--fg)] ${focus}`;

const quiet = `self-start rounded-full px-2 py-2 text-left text-sm text-[var(--accent)] ${focus}`;

export function HudScreen() {
  const [agents, setAgents] = useState<Agent[]>(freshAgents);
  const [note, setNote] = useState("Nothing has been answered yet.");
  const [focusTick, setFocusTick] = useState(0);
  const focusId = useRef<string | null>(null);
  const headingId = useId();

  const requestFocus = useCallback((id: string) => {
    focusId.current = id;
    setFocusTick((value) => value + 1);
  }, []);

  useEffect(() => {
    if (focusTick === 0) return;
    const id = focusId.current;
    if (!id) return;
    document.getElementById(id)?.focus({
      preventScroll: false,
      focusVisible: true,
    } as FocusOptions);
  }, [focusTick]);

  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    let bank = 0;

    const loop = (now: number) => {
      bank += ((now - last) / 1000) * DEMO_MINUTES_PER_SECOND;
      last = now;
      if (bank >= 0.2) {
        const step = bank;
        bank = 0;
        setAgents((current) => advanceAgents(current, step));
      }
      frame = requestAnimationFrame(loop);
    };

    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  const rows = sortAgents(agents);

  function onAnswer(id: string, kind: AnswerKind) {
    const current = agents.find((agent) => agent.id === id);
    const choice = current?.[kind];
    if (!current || current.status !== "needs-you" || !choice) return;
    const nextWaiting = sortAgents(agents).find(
      (agent) => agent.status === "needs-you" && agent.id !== id,
    );
    setAgents((prev) => answerAgent(prev, id, kind));
    setNote(answeredLine(current.name, kind, choice.continuesAs));
    requestFocus(nextWaiting ? approveButtonId(nextWaiting.id) : "hud-note");
  }

  function onReset() {
    const next = freshAgents();
    setAgents(next);
    setNote("The strip is waiting again.");
    const lead = sortAgents(next).find((agent) => agent.status === "needs-you");
    if (lead) requestFocus(approveButtonId(lead.id));
  }

  return (
    <div className="h-full overflow-auto">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6 sm:py-8">
        <p className="text-sm leading-relaxed text-[var(--fg-muted)]">
          Six agents are on a workshop desk. The ones that need a person sit at the top,
          longest wait first. Approve, or send the reply written on the button, and that
          agent goes back to work. The clock is sped up. Nothing is sent anywhere.
        </p>

        <div className="flex flex-col gap-2" data-notice="hud-strip">
          <h2 id={headingId} className="text-sm font-medium">
            On the strip
          </h2>
          <p className="text-sm tabular-nums" data-summary="">
            {summaryLine(agents)}
          </p>
          <p id="hud-note" role="status" aria-atomic="true" tabIndex={-1} className={`text-sm ${focus}`}>
            {note}
          </p>
        </div>

        <ol aria-labelledby={headingId} className="m-0 list-none overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-0">
          {rows.map((agent) => (
            <AgentRow key={agent.id} agent={agent} onAnswer={onAnswer} />
          ))}
        </ol>

        {isPristine(agents) ? null : (
          <button type="button" onClick={onReset} className={quiet}>
            Show the strip again
          </button>
        )}
      </div>
    </div>
  );
}

function AgentRow({
  agent,
  onAnswer,
}: {
  agent: Agent;
  onAnswer: (id: string, kind: AnswerKind) => void;
}) {
  const waiting = agent.status === "needs-you" && agent.approve != null && agent.reply != null;
  const percent = shownPercent(agent.limitLeft);
  const line = waiting && agent.ask ? agent.ask : agent.task;

  return (
    <li
      data-agent={agent.id}
      data-status={agent.status}
      data-notice={waiting ? "hud-waiting" : undefined}
      className={`border-t border-[var(--border)] px-3 py-3 first:border-t-0 ${
        waiting ? "shadow-[inset_3px_0_0_var(--accent)]" : ""
      }`}
    >
      <div className="flex items-center gap-2.5">
        <span className={styles.dot} data-status={agent.status} data-wait-dot="" aria-hidden="true" />
        <h3 className="text-sm font-medium">{agent.name}</h3>
        <p className="text-sm text-[var(--fg-muted)]">
          <span className={waiting ? "text-[var(--fg)]" : undefined}>{statusLabel(agent.status)}</span>
          <span aria-hidden="true"> · </span>
          <span className="tabular-nums">{elapsedLabel(agent.elapsedMin)}</span>
          <span className="sr-only"> elapsed</span>
        </p>
        <p
          className="ml-auto shrink-0 text-sm tabular-nums"
          data-notice={waiting ? "hud-limit" : undefined}
        >
          {limitLeftLabel(agent.limitLeft)}
        </p>
      </div>

      <p className="mt-1 pl-[18px] text-sm leading-relaxed">{line}</p>

      <div
        className={`${styles.track} mt-2 ml-[18px]`}
        role="meter"
        aria-label={`${agent.name}, limit left`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={limitLeftLabel(agent.limitLeft)}
      >
        <div className={styles.fill} data-limit-fill="" style={{ width: `${percent}%` }} />
      </div>

      {waiting ? (
        <div className="mt-3 flex flex-wrap gap-2 pl-[18px]" data-notice="hud-reply">
          <button
            type="button"
            id={approveButtonId(agent.id)}
            className={approveButton}
            aria-label={actionName(agent, "approve")}
            onClick={() => onAnswer(agent.id, "approve")}
          >
            {agent.approve?.label}
          </button>
          <button
            type="button"
            id={replyButtonId(agent.id)}
            className={replyButton}
            aria-label={actionName(agent, "reply")}
            onClick={() => onAnswer(agent.id, "reply")}
          >
            {agent.reply?.label}
          </button>
        </div>
      ) : null}
    </li>
  );
}
