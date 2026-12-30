"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import styles from "./approval-triage.module.css";
import {
  DECISIONS,
  FILTER_LABEL,
  INITIAL_QUEUE,
  QUEUE_FILTERS,
  RISK_LABEL,
  RUNS,
  approveRunName,
  approveShared,
  approveSharedLabel,
  collapsedRunLine,
  completionId,
  completionLine,
  decide,
  decidedRuns,
  emptyFilterLine,
  filterButtonId,
  filterCount,
  formatMoney,
  formatWait,
  groupHeadingId,
  oldestWait,
  previewButtonId,
  previewId,
  previewLabel,
  previewName,
  progressLine,
  progressName,
  rejectRunName,
  riskBreakdown,
  runApproveId,
  runMatchesFilter,
  runSettledId,
  runSettledLine,
  runStatusLine,
  runUndoId,
  runsOf,
  sharedApproveId,
  sharedDecisions,
  sharedSettledId,
  sharedSettledLine,
  sharedTotalLine,
  sharedUndoId,
  singleDecisions,
  singleRunOrder,
  summaryLine,
  undo,
  undoRunName,
  undoRunNote,
  undoShared,
  undoSharedName,
  undoSharedNote,
  waitLine,
  waiting,
  type Decision,
  type DecisionId,
  type QueueFilter,
  type QueueState,
  type RiskTally,
  type Run,
  type Verdict,
} from "./queue";

const DAY = 24 * 60;

export function ApprovalTriageScreen() {
  const reducedMotion = useReducedMotion();
  const [state, setState] = useState<QueueState>(INITIAL_QUEUE);
  const [filter, setFilter] = useState<QueueFilter>("all");
  const [open, setOpen] = useState<DecisionId | null>(null);
  const [note, setNote] = useState("Nothing is decided yet.");
  const [focusTick, setFocusTick] = useState(0);
  const focusId = useRef<string | null>(null);

  const requestFocus = useCallback((id: string) => {
    focusId.current = id;
    setFocusTick((value) => value + 1);
  }, []);

  useEffect(() => {
    if (focusTick === 0) return;
    const id = focusId.current;
    if (!id) return;
    document.getElementById(id)?.focus({ focusVisible: true } as FocusOptions);
  }, [focusTick]);

  useEffect(() => {
    if (!open) return;
    const current = open;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(null);
      requestFocus(previewButtonId(current));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, requestFocus]);

  const singles = singleDecisions(DECISIONS, RUNS);
  const shared = sharedDecisions(DECISIONS, RUNS);
  const order = singleRunOrder(DECISIONS, RUNS);
  const openRuns = waiting(RUNS, state);
  const singleCount = order.filter((run) => !state.verdicts[run.id]).length;
  const sharedCount = openRuns.length - singleCount;
  const finished = openRuns.length === 0;
  const pristine = Object.keys(state.verdicts).length === 0;
  const tallies = riskBreakdown(RUNS, state);

  function onRunVerdict(run: Run, verdict: Verdict) {
    const next = decide(state, run.id, verdict);
    if (next === state) return;
    setState(next);
    setNote(
      waiting(RUNS, next).length === 0 ? "The queue is finished." : runStatusLine(run, verdict),
    );
    if (waiting(RUNS, next).length === 0) {
      requestFocus(completionId);
      return;
    }
    // Keep the keyboard moving down the ranked list: the next run still waiting.
    const index = order.findIndex((entry) => entry.id === run.id);
    const after = [...order.slice(index + 1), ...order.slice(0, index)].find(
      (entry) => !next.verdicts[entry.id],
    );
    if (after && runMatchesFilter(next, after.id, filter)) {
      requestFocus(runApproveId(after.id));
      return;
    }
    const nextShared = shared.find((decision) =>
      runsOf(RUNS, decision.id).some((entry) => !next.verdicts[entry.id]),
    );
    if (filter !== "decided" && nextShared) {
      requestFocus(sharedApproveId(nextShared.id));
      return;
    }
    requestFocus(filter === "remaining" ? filterButtonId("remaining") : runSettledId(run.id));
  }

  function onShared(decision: Decision) {
    const members = runsOf(waiting(RUNS, state), decision.id);
    const next = approveShared(DECISIONS, RUNS, state, decision.id);
    if (next === state) return;
    setState(next);
    setOpen((current) => (current === decision.id ? null : current));
    setNote(
      waiting(RUNS, next).length === 0
        ? "The queue is finished."
        : `${decision.label}: ${sharedSettledLine(decision, members)}`,
    );
    if (waiting(RUNS, next).length === 0) {
      requestFocus(completionId);
      return;
    }
    requestFocus(filter === "remaining" ? filterButtonId("remaining") : sharedSettledId(decision.id));
  }

  function onUndoRun(run: Run) {
    const next = undo(state, run.id);
    if (next === state) return;
    setState(next);
    setNote(undoRunNote(run));
    if (filter === "decided") {
      const still = decidedRuns(RUNS, next);
      const nextRun = still.find((entry) => order.some((single) => single.id === entry.id));
      if (nextRun) {
        requestFocus(runUndoId(nextRun.id));
        return;
      }
      const nextGroup = shared.find((decision) =>
        runsOf(RUNS, decision.id).every((entry) => next.verdicts[entry.id]),
      );
      requestFocus(nextGroup ? sharedUndoId(nextGroup.id) : filterButtonId("decided"));
      return;
    }
    requestFocus(runApproveId(run.id));
  }

  function onUndoShared(decision: Decision) {
    const next = undoShared(RUNS, state, decision.id);
    if (next === state) return;
    setState(next);
    setNote(undoSharedNote(decision));
    if (filter === "decided") {
      const nextGroup = shared.find(
        (entry) =>
          entry.id !== decision.id &&
          runsOf(RUNS, entry.id).every((run) => next.verdicts[run.id]),
      );
      if (nextGroup) {
        requestFocus(sharedUndoId(nextGroup.id));
        return;
      }
      const nextRun = decidedRuns(RUNS, next).find((entry) =>
        order.some((single) => single.id === entry.id),
      );
      requestFocus(nextRun ? runUndoId(nextRun.id) : filterButtonId("decided"));
      return;
    }
    requestFocus(sharedApproveId(decision.id));
  }

  function onReset() {
    setState(INITIAL_QUEUE);
    setFilter("all");
    setOpen(null);
    setNote("The runs are waiting again.");
    const first = order[0];
    if (first) requestFocus(runApproveId(first.id));
  }

  const visibleSingles = singles.filter((decision) =>
    runsOf(RUNS, decision.id).some((run) => runMatchesFilter(state, run.id, filter)),
  );
  const visibleShared = shared.filter((decision) => {
    const members = runsOf(RUNS, decision.id);
    const done = members.every((run) => state.verdicts[run.id]);
    if (filter === "all") return true;
    if (filter === "remaining") return !done;
    return done;
  });

  return (
    <div className={styles.page}>
      <div className={styles.wrap}>
        <p className={styles.kicker}>Waiting for a person</p>
        <div className={styles.lede}>
          <p>
            Forty agent runs in an ERP have stopped and wait for approval. One stopped run is
            an honest handoff. Forty is a queue, and a queue of identical confirms teaches
            people to click through.
          </p>
          <p>
            So the order is risk, not arrival. Runs are grouped by what a yes would decide.
            One yes covers a group only when the risk is low, the change is the same every
            time, and it can be undone. Everything else is read one by one, and says why.
          </p>
        </div>

        <QueueProgress tallies={tallies} state={state} />

        <div className={styles.filter} role="group" aria-label="Show runs">
          {QUEUE_FILTERS.map((value) => {
            const count = filterCount(RUNS, state, value);
            return (
              <button
                key={value}
                type="button"
                id={filterButtonId(value)}
                aria-pressed={filter === value}
                onClick={() => {
                  setFilter(value);
                  document.getElementById("triage-single")?.scrollIntoView({
                    block: "start",
                    behavior: reducedMotion ? "auto" : "smooth",
                  });
                }}
                className={`${styles.filterButton} ${styles.focus}`}
              >
                {FILTER_LABEL[value]}
                <span className={styles.filterCount}>{count}</span>
              </button>
            );
          })}
        </div>

        {finished ? (
          <div
            id={completionId}
            tabIndex={-1}
            className={`${styles.complete} ${styles.focus}`}
          >
            <p className={styles.completeTitle}>{completionLine(DECISIONS, RUNS, state)}</p>
            <p className={styles.waitLine}>{waitLine(RUNS, state)}</p>
            <p role="status" aria-atomic="true" className={styles.status}>
              {note}
            </p>
          </div>
        ) : (
          <div className={styles.tallyBlock}>
            <p className={styles.tally}>{summaryLine(DECISIONS, RUNS, state)}</p>
            <p className={styles.waitLine} data-notice="triage-wait">
              {waitLine(RUNS, state)}
            </p>
            <p role="status" aria-atomic="true" className={styles.status}>
              {note}
            </p>
          </div>
        )}

        <nav aria-label="Sections" className={styles.jump}>
          <a href="#triage-single" className={styles.focus}>
            Read one by one ({singleCount})
          </a>
          <a href="#triage-shared" className={styles.focus}>
            One yes per decision ({sharedCount})
          </a>
        </nav>

        <section aria-labelledby="triage-single" data-notice="triage-single" className={styles.section}>
          <h2 id="triage-single" tabIndex={-1} className={`${styles.sectionTitle} ${styles.focus}`}>
            Read one by one
          </h2>
          <p className={styles.sectionNote}>
            High risk first, then the longest wait. Each group says why a single yes is not
            enough.
          </p>
          {visibleSingles.length === 0 ? (
            <p className={styles.empty}>{emptyFilterLine(filter, "single")}</p>
          ) : (
            <ol className={styles.groups}>
              {visibleSingles.map((decision) => (
                <SingleGroup
                  key={decision.id}
                  decision={decision}
                  runs={runsOf(RUNS, decision.id)}
                  state={state}
                  filter={filter}
                  onVerdict={onRunVerdict}
                  onUndo={onUndoRun}
                />
              ))}
            </ol>
          )}
        </section>

        <section aria-labelledby="triage-shared" data-notice="triage-shared" className={styles.section}>
          <h2 id="triage-shared" tabIndex={-1} className={`${styles.sectionTitle} ${styles.focus}`}>
            One yes per decision
          </h2>
          <p className={styles.sectionNote}>
            Low risk, the same change every time, and it can be undone. The preview says what a
            yes does before you give it.
          </p>
          {visibleShared.length === 0 ? (
            <p className={styles.empty}>{emptyFilterLine(filter, "shared")}</p>
          ) : (
            <ol className={styles.groups}>
              {visibleShared.map((decision) => (
                <SharedGroup
                  key={decision.id}
                  decision={decision}
                  runs={runsOf(RUNS, decision.id)}
                  state={state}
                  open={open === decision.id}
                  onToggle={() =>
                    setOpen((current) => (current === decision.id ? null : decision.id))
                  }
                  onApprove={() => onShared(decision)}
                  onUndo={() => onUndoShared(decision)}
                />
              ))}
            </ol>
          )}
        </section>

        {pristine ? null : (
          <button
            type="button"
            onClick={onReset}
            className={`${styles.quiet} ${styles.focus} ${styles.reset}`}
          >
            Put the queue back
          </button>
        )}
      </div>
    </div>
  );
}

function QueueProgress({ tallies, state }: { tallies: readonly RiskTally[]; state: QueueState }) {
  const done = decidedRuns(RUNS, state).length;
  return (
    <div className={styles.progress} data-notice="triage-progress">
      <div className={styles.progressHead}>
        <p className={styles.progressLine}>{progressLine(RUNS, state)}</p>
      </div>
      <div
        className={styles.bar}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={RUNS.length}
        aria-valuenow={done}
        aria-label={progressName(RUNS, state)}
      >
        {tallies.map((tally) => (
          <span
            key={tally.risk}
            className={styles.seg}
            data-risk={tally.risk}
            style={{ flexGrow: tally.total, flexBasis: 0 }}
          >
            <span
              className={styles.segFill}
              style={{ width: tally.total === 0 ? "0%" : `${(tally.decided / tally.total) * 100}%` }}
            />
          </span>
        ))}
      </div>
      <ul className={styles.legend}>
        {tallies.map((tally) => (
          <li key={tally.risk} className={styles.legendItem} data-risk={tally.risk}>
            <span className={styles.riskMark} aria-hidden="true" />
            {RISK_LABEL[tally.risk]} {tally.decided} of {tally.total}
          </li>
        ))}
      </ul>
    </div>
  );
}

function GroupHead({ decision, runs }: { decision: Decision; runs: readonly Run[] }) {
  const count = runs.length;
  return (
    <>
      <div className={styles.groupTop}>
        <p className={styles.risk} data-risk={decision.risk}>
          <span className={styles.riskMark} aria-hidden="true" />
          {RISK_LABEL[decision.risk]}
        </p>
        <p className={styles.oldest}>Oldest waited {formatWait(oldestWait(runs))}</p>
      </div>
      <h3 id={groupHeadingId(decision.id)} tabIndex={-1} className={`${styles.groupTitle} ${styles.focus}`}>
        {decision.label}
        <span className={styles.groupCount}>
          <span className="sr-only">, </span>
          {count === 1 ? "1 run" : `${count} runs`}
        </span>
      </h3>
      <p className={styles.effect}>
        <span className={styles.label}>A yes: </span>
        {decision.effect}
      </p>
    </>
  );
}

function SingleGroup({
  decision,
  runs,
  state,
  filter,
  onVerdict,
  onUndo,
}: {
  decision: Decision;
  runs: readonly Run[];
  state: QueueState;
  filter: QueueFilter;
  onVerdict: (run: Run, verdict: Verdict) => void;
  onUndo: (run: Run) => void;
}) {
  const visible = runs.filter((run) => runMatchesFilter(state, run.id, filter));
  return (
    <li className={styles.group} data-risk={decision.risk} data-decision={decision.id}>
      <GroupHead decision={decision} runs={runs} />
      {decision.why ? (
        <p className={styles.why}>
          <span className={styles.label}>Why one by one: </span>
          {decision.why}
        </p>
      ) : null}
      <ul className={styles.runs}>
        {visible.map((run) => (
          <RunCard
            key={run.id}
            run={run}
            verdict={state.verdicts[run.id]}
            onApprove={() => onVerdict(run, "approved")}
            onReject={() => onVerdict(run, "rejected")}
            onUndo={() => onUndo(run)}
          />
        ))}
      </ul>
    </li>
  );
}

function Change({ from, to }: { from: string; to: string }) {
  return (
    <span className={styles.change}>
      <span className={styles.from}>{from}</span>
      <span aria-hidden="true" className={styles.arrow}>
        →
      </span>
      <span className="sr-only"> becomes </span>
      <span className={styles.to}>{to}</span>
    </span>
  );
}

function Wait({ minutes }: { minutes: number }) {
  return (
    <span className={styles.wait} data-long={minutes >= DAY ? "true" : "false"}>
      Waiting {formatWait(minutes)}
    </span>
  );
}

function RunCard({
  run,
  verdict,
  onApprove,
  onReject,
  onUndo,
}: {
  run: Run;
  verdict: Verdict | undefined;
  onApprove: () => void;
  onReject: () => void;
  onUndo: () => void;
}) {
  const decided = Boolean(verdict);
  return (
    <li className={styles.run} data-run={run.id} data-verdict={verdict ?? "waiting"}>
      <div
        className={`${styles.fold} ${styles.motion}`}
        data-open={decided ? "false" : "true"}
        aria-hidden={decided ? true : undefined}
      >
        <div className={styles.clip} inert={decided ? true : undefined}>
          <h4 className={styles.runTitle}>{run.title}</h4>
          <p className={styles.meta}>
            <Wait minutes={run.waitedMin} />
            {" · "}
            {run.record} · {run.agent}
          </p>
          <p className={styles.changeLine}>
            <Change from={run.from} to={run.to} />
          </p>
          {run.note ? <p className={styles.note}>{run.note}</p> : null}
          <div className={styles.actions}>
            <button
              type="button"
              id={runApproveId(run.id)}
              aria-label={approveRunName(run)}
              onClick={onApprove}
              className={`${styles.primary} ${styles.focus}`}
            >
              Approve
            </button>
            <button
              type="button"
              aria-label={rejectRunName(run)}
              onClick={onReject}
              className={`${styles.quiet} ${styles.focus}`}
            >
              Reject
            </button>
          </div>
        </div>
      </div>
      <div
        className={`${styles.fold} ${styles.motion}`}
        data-open={decided ? "true" : "false"}
        aria-hidden={decided ? undefined : true}
      >
        <div className={styles.clip} inert={decided ? undefined : true}>
          <div className={styles.collapsed}>
            <p
              id={runSettledId(run.id)}
              tabIndex={-1}
              className={`${styles.collapsedLine} ${styles.focus}`}
            >
              {verdict ? collapsedRunLine(run, verdict) : runSettledLine(run, "approved")}
            </p>
            <button
              type="button"
              id={runUndoId(run.id)}
              aria-label={undoRunName(run)}
              onClick={onUndo}
              className={`${styles.quiet} ${styles.focus}`}
            >
              Undo
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}

function SharedGroup({
  decision,
  runs,
  state,
  open,
  onToggle,
  onApprove,
  onUndo,
}: {
  decision: Decision;
  runs: readonly Run[];
  state: QueueState;
  open: boolean;
  onToggle: () => void;
  onApprove: () => void;
  onUndo: () => void;
}) {
  const pending = runs.filter((run) => !state.verdicts[run.id]);
  const done = pending.length === 0;
  const listOpen = open && !done;
  const total = sharedTotalLine(decision, runs);
  const kind = runs[0]?.kind;

  return (
    <li
      className={styles.group}
      data-risk={decision.risk}
      data-decision={decision.id}
      data-done={done ? "true" : "false"}
    >
      <div
        className={`${styles.fold} ${styles.motion}`}
        data-open={done ? "false" : "true"}
        aria-hidden={done ? true : undefined}
      >
        <div className={styles.clip} inert={done ? true : undefined}>
          <GroupHead decision={decision} runs={runs} />
          {kind ? (
            <p className={styles.same}>
              <span className={styles.label}>The same each time: </span>
              {kind}
              {total ? ` ${total}` : null}
            </p>
          ) : null}
          <div className={styles.actions}>
            <button
              type="button"
              id={sharedApproveId(decision.id)}
              aria-label={`${approveSharedLabel(decision, pending.length)}: ${decision.label}`}
              onClick={onApprove}
              className={`${styles.primary} ${styles.focus}`}
            >
              {approveSharedLabel(decision, pending.length)}
            </button>
            <button
              type="button"
              id={previewButtonId(decision.id)}
              aria-expanded={listOpen}
              aria-controls={previewId(decision.id)}
              aria-label={previewName(decision, pending.length, listOpen)}
              onClick={onToggle}
              className={`${styles.quiet} ${styles.focus}`}
            >
              {previewLabel(pending.length, listOpen)}
            </button>
          </div>
          <div
            id={previewId(decision.id)}
            data-preview={decision.id}
            data-open={listOpen ? "true" : "false"}
            className={`${styles.drawer} ${styles.motion}`}
          >
            <div className={styles.clip} inert={listOpen ? undefined : true}>
              <ul className={styles.rows} aria-label={`What changes: ${decision.label}`}>
                {pending.map((run) => (
                  <li key={run.id} className={styles.row}>
                    <span className={styles.rowRecord}>{run.record}</span>
                    <span className={styles.rowChange}>
                      <Change from={run.from} to={run.to} />
                      {run.amount != null ? (
                        <span className={styles.rowAmount}> · {formatMoney(run.amount)}</span>
                      ) : null}
                    </span>
                    <span className={styles.rowWait}>
                      <Wait minutes={run.waitedMin} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
      <div
        className={`${styles.fold} ${styles.motion}`}
        data-open={done ? "true" : "false"}
        aria-hidden={done ? undefined : true}
      >
        <div className={styles.clip} inert={done ? undefined : true}>
          <div className={styles.collapsed}>
            <p
              id={sharedSettledId(decision.id)}
              tabIndex={-1}
              className={`${styles.collapsedLine} ${styles.focus}`}
            >
              {decision.label}. {sharedSettledLine(decision, runs)}
            </p>
            <button
              type="button"
              id={sharedUndoId(decision.id)}
              aria-label={undoSharedName(decision)}
              onClick={onUndo}
              className={`${styles.quiet} ${styles.focus}`}
            >
              Undo
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}
