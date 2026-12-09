"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./approval-triage.module.css";
import {
  DECISIONS,
  INITIAL_QUEUE,
  RISK_LABEL,
  RUNS,
  approveRunName,
  approveShared,
  approveSharedLabel,
  decide,
  formatMoney,
  formatWait,
  groupHeadingId,
  oldestWait,
  previewButtonId,
  previewId,
  previewLabel,
  previewName,
  rejectRunName,
  runApproveId,
  runSettledId,
  runSettledLine,
  runStatusLine,
  runsOf,
  sharedApproveId,
  sharedDecisions,
  sharedSettledId,
  sharedSettledLine,
  sharedTotalLine,
  singleDecisions,
  singleRunOrder,
  summaryLine,
  waitLine,
  waiting,
  type Decision,
  type DecisionId,
  type QueueState,
  type Run,
  type Verdict,
} from "./queue";

const DAY = 24 * 60;

export function ApprovalTriageScreen() {
  const [state, setState] = useState<QueueState>(INITIAL_QUEUE);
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
  const singleCount = order.length;
  const sharedCount = RUNS.length - singleCount;
  const pristine = Object.keys(state.verdicts).length === 0;

  function onRunVerdict(run: Run, verdict: Verdict) {
    const next = decide(state, run.id, verdict);
    if (next === state) return;
    setState(next);
    setNote(runStatusLine(run, verdict));
    // Keep the keyboard moving down the ranked list: the next run still waiting.
    const index = order.findIndex((entry) => entry.id === run.id);
    const after = [...order.slice(index + 1), ...order.slice(0, index)].find(
      (entry) => !next.verdicts[entry.id],
    );
    requestFocus(after ? runApproveId(after.id) : runSettledId(run.id));
  }

  function onShared(decision: Decision) {
    const members = runsOf(waiting(RUNS, state), decision.id);
    const next = approveShared(DECISIONS, RUNS, state, decision.id);
    if (next === state) return;
    setState(next);
    setOpen((current) => (current === decision.id ? null : current));
    setNote(`${decision.label}: ${sharedSettledLine(decision, members)}`);
    requestFocus(sharedSettledId(decision.id));
  }

  function onReset() {
    setState(INITIAL_QUEUE);
    setOpen(null);
    setNote("The runs are waiting again.");
    const first = order[0];
    if (first) requestFocus(runApproveId(first.id));
  }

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

        <div className={styles.tallyBlock}>
          <p className={styles.tally}>{summaryLine(DECISIONS, RUNS, state)}</p>
          <p className={styles.waitLine}>{waitLine(RUNS, state)}</p>
          <p role="status" aria-atomic="true" className={styles.status}>
            {note}
          </p>
        </div>

        <nav aria-label="Sections" className={styles.jump}>
          <a href="#triage-single" className={styles.focus}>
            Read one by one ({singleCount})
          </a>
          <a href="#triage-shared" className={styles.focus}>
            One yes per decision ({sharedCount})
          </a>
        </nav>

        <section aria-labelledby="triage-single" className={styles.section}>
          <h2 id="triage-single" tabIndex={-1} className={`${styles.sectionTitle} ${styles.focus}`}>
            Read one by one
          </h2>
          <p className={styles.sectionNote}>
            High risk first, then the longest wait. Each group says why a single yes is not
            enough.
          </p>
          <ol className={styles.groups}>
            {singles.map((decision) => (
              <SingleGroup
                key={decision.id}
                decision={decision}
                runs={runsOf(RUNS, decision.id)}
                state={state}
                onVerdict={onRunVerdict}
              />
            ))}
          </ol>
        </section>

        <section aria-labelledby="triage-shared" className={styles.section}>
          <h2 id="triage-shared" tabIndex={-1} className={`${styles.sectionTitle} ${styles.focus}`}>
            One yes per decision
          </h2>
          <p className={styles.sectionNote}>
            Low risk, the same change every time, and it can be undone. The preview says what a
            yes does before you give it.
          </p>
          <ol className={styles.groups}>
            {shared.map((decision) => (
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
              />
            ))}
          </ol>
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
  onVerdict,
}: {
  decision: Decision;
  runs: readonly Run[];
  state: QueueState;
  onVerdict: (run: Run, verdict: Verdict) => void;
}) {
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
        {runs.map((run) => (
          <RunCard
            key={run.id}
            run={run}
            verdict={state.verdicts[run.id]}
            onApprove={() => onVerdict(run, "approved")}
            onReject={() => onVerdict(run, "rejected")}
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
}: {
  run: Run;
  verdict: Verdict | undefined;
  onApprove: () => void;
  onReject: () => void;
}) {
  return (
    <li className={styles.run} data-run={run.id} data-verdict={verdict ?? "waiting"}>
      <h4 className={styles.runTitle}>{run.title}</h4>
      <p className={styles.meta}>
        {verdict ? null : (
          <>
            <Wait minutes={run.waitedMin} />
            {" · "}
          </>
        )}
        {run.record} · {run.agent}
      </p>
      <p className={styles.changeLine}>
        <Change from={run.from} to={run.to} />
      </p>
      {run.note ? <p className={styles.note}>{run.note}</p> : null}
      {verdict ? (
        <p id={runSettledId(run.id)} tabIndex={-1} className={`${styles.settled} ${styles.focus}`}>
          {runSettledLine(run, verdict)}
        </p>
      ) : (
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
      )}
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
}: {
  decision: Decision;
  runs: readonly Run[];
  state: QueueState;
  open: boolean;
  onToggle: () => void;
  onApprove: () => void;
}) {
  const pending = runs.filter((run) => !state.verdicts[run.id]);
  const done = pending.length === 0;
  const listOpen = open && !done;
  const total = sharedTotalLine(decision, runs);
  const kind = runs[0]?.kind;

  return (
    <li className={styles.group} data-risk={decision.risk} data-decision={decision.id}>
      <GroupHead decision={decision} runs={runs} />
      {kind ? (
        <p className={styles.same}>
          <span className={styles.label}>The same each time: </span>
          {kind}
          {total ? ` ${total}` : null}
        </p>
      ) : null}
      {done ? (
        <div className={styles.actions}>
          <p
            id={sharedSettledId(decision.id)}
            tabIndex={-1}
            className={`${styles.settled} ${styles.focus}`}
          >
            {sharedSettledLine(decision, runs)}
          </p>
        </div>
      ) : (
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
      )}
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
    </li>
  );
}
