"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import styles from "./silent-approvals.module.css";
import {
  FLOWS,
  GROUP_LABEL,
  GROUP_ORDER,
  INITIAL_DESK,
  approveButtonId,
  approveGroup,
  approveLabel,
  approveName,
  asideButtonId,
  asideLabel,
  asideNote,
  asideViews,
  decideException,
  decisionIndex,
  exceptionButtonId,
  exceptionSettledLine,
  flowMeta,
  formatMoney,
  groupBlurb,
  headingId,
  isPristine,
  leaveGroup,
  leaveLabel,
  leaveName,
  listId,
  membersOf,
  oneApproveLabel,
  oneLeaveLabel,
  ordinal,
  putBack,
  putBackLabel,
  putBackNote,
  setAside,
  settledGroupId,
  settledItemId,
  settledLine,
  shareLabel,
  showButtonId,
  showLabel,
  showName,
  summaryLine,
  type Consequence,
  type DeskState,
  type Verdict,
  type WaitingFlow,
} from "./flows";
import { PaperStack } from "./paper-stack";

export function SilentApprovalsScreen() {
  const [state, setState] = useState<DeskState>(INITIAL_DESK);
  const [open, setOpen] = useState<Consequence | null>(null);
  const [note, setNote] = useState("Nothing is approved yet.");
  const [focusTick, setFocusTick] = useState(0);
  const focusId = useRef<string | null>(null);
  const baseId = useId();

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
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      const consequence = open;
      setOpen(null);
      requestFocus(showButtonId(consequence));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, requestFocus]);

  const groupsHeading = `${baseId}-groups`;
  const asideHeading = `${baseId}-aside`;
  const aside = asideViews(FLOWS, state);

  function onToggle(consequence: Consequence) {
    setOpen((current) => (current === consequence ? null : consequence));
  }

  function onGroupVerdict(consequence: Consequence, verdict: Verdict) {
    const group = membersOf(FLOWS, state, consequence);
    const next =
      verdict === "approved"
        ? approveGroup(FLOWS, state, consequence)
        : leaveGroup(FLOWS, state, consequence);
    if (next === state) return;
    setState(next);
    setOpen((current) => (current === consequence ? null : current));
    setNote(settledLine(consequence, verdict, group));
    requestFocus(settledGroupId(consequence));
  }

  function onAside(id: string) {
    const item = FLOWS.find((entry) => entry.id === id);
    if (!item) return;
    const group = membersOf(FLOWS, state, item.consequence);
    const index = group.findIndex((entry) => entry.id === id);
    const next = setAside(FLOWS, state, id);
    if (next === state) return;
    setState(next);
    setNote(asideNote(item.title));
    if (group.length <= 1) {
      requestFocus(headingId(item.consequence));
      return;
    }
    const neighbor = group[index + 1] ?? group[index - 1];
    if (neighbor) requestFocus(asideButtonId(neighbor.id));
  }

  function onPutBack(id: string) {
    const item = FLOWS.find((entry) => entry.id === id);
    if (!item) return;
    const next = putBack(FLOWS, state, id);
    if (next === state) return;
    setState(next);
    setNote(putBackNote(item.title));
    requestFocus(open === item.consequence ? asideButtonId(id) : showButtonId(item.consequence));
  }

  function onExceptionVerdict(id: string, verdict: Verdict) {
    const item = FLOWS.find((entry) => entry.id === id);
    if (!item) return;
    const next = decideException(FLOWS, state, id, verdict);
    if (next === state) return;
    setState(next);
    setNote(exceptionSettledLine(verdict, item.title));
    requestFocus(settledItemId(id));
  }

  function onReset() {
    setState(INITIAL_DESK);
    setOpen(null);
    setNote("The flows are waiting again.");
    requestFocus(approveButtonId("told"));
  }

  return (
    <div className={styles.page}>
      <div className={styles.wrap}>
        <p className={styles.kicker}>Waiting for a person</p>
        <p className={styles.lede}>
          Flows are waiting for a person. They are grouped by what a yes would do, so one
          decision covers a whole group. A flow that does not fit is set aside, and that
          decision does not cover it. Each slip still shows when it arrived. That time does
          not set the order.
        </p>
        <p className={styles.tally}>{summaryLine(FLOWS, state)}</p>
        <p role="status" aria-atomic="true" className={styles.status}>
          {note}
        </p>

        <div className={styles.layout}>
          <section aria-labelledby={groupsHeading} data-notice="silent-groups" className={styles.decisions}>
            <h2 id={groupsHeading} className={styles.sectionTitle}>
              One decision for each consequence
            </h2>
            <ul className={styles.groups}>
              {GROUP_ORDER.map((consequence) => (
                <GroupBand
                  key={consequence}
                  consequence={consequence}
                  members={membersOf(FLOWS, state, consequence)}
                  verdict={state.groups[consequence]}
                  open={open === consequence}
                  onToggle={() => onToggle(consequence)}
                  onApprove={() => onGroupVerdict(consequence, "approved")}
                  onLeave={() => onGroupVerdict(consequence, "left")}
                  onAside={onAside}
                />
              ))}
            </ul>
            {isPristine(state) ? null : (
              <button
                type="button"
                id="silent-reset"
                onClick={onReset}
                className={`${styles.quiet} ${styles.focus} ${styles.reset}`}
              >
                Show the queue again
              </button>
            )}
          </section>

          <section aria-labelledby={asideHeading} data-notice="silent-aside" className={styles.aside}>
            <h2 id={asideHeading} className={styles.sectionTitle}>
              Set aside
            </h2>
            <p className={styles.sectionNote}>
              These do not share a group&rsquo;s consequence. Each one is its own decision.
            </p>
            <ul className={styles.asideList}>
              {aside.map((view) => (
                <AsideCard
                  key={view.item.id}
                  item={view.item}
                  reason={view.reason}
                  setAsideByPerson={view.setAsideByPerson}
                  verdict={state.exceptions[view.item.id]}
                  canPutBack={
                    view.setAsideByPerson &&
                    state.groups[view.item.consequence] == null &&
                    state.exceptions[view.item.id] == null
                  }
                  onApprove={() => onExceptionVerdict(view.item.id, "approved")}
                  onLeave={() => onExceptionVerdict(view.item.id, "left")}
                  onPutBack={() => onPutBack(view.item.id)}
                />
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

function GroupBand({
  consequence,
  members,
  verdict,
  open,
  onToggle,
  onApprove,
  onLeave,
  onAside,
}: {
  consequence: Consequence;
  members: readonly WaitingFlow[];
  verdict: Verdict | undefined;
  open: boolean;
  onToggle: () => void;
  onApprove: () => void;
  onLeave: () => void;
  onAside: (id: string) => void;
}) {
  const waiting = verdict == null && members.length > 0;
  const listOpen = open && waiting;
  const count = members.length;

  return (
    <li className={styles.band} data-group={consequence}>
      <div className={styles.bandTop}>
        <span className={styles.index} aria-hidden="true">
          {decisionIndex(consequence)}
        </span>
        <h3 id={headingId(consequence)} tabIndex={-1} className={`${styles.title} ${styles.focus}`}>
          {GROUP_LABEL[consequence]}
        </h3>
        <p className={styles.count}>
          <span className="sr-only">{count === 1 ? "1 flow" : `${count} flows`}. </span>
          <span aria-hidden="true">{count}</span>
        </p>
      </div>
      <div data-notice={consequence === "told" ? "silent-slips" : undefined}>
        <PaperStack count={count} name={consequence} />
      </div>
      <p className={styles.blurb}>{groupBlurb(consequence, members, verdict != null)}</p>
      {waiting ? (
        <div className={styles.actions}>
          <button
            type="button"
            id={approveButtonId(consequence)}
            data-notice={consequence === "told" ? "silent-approve" : undefined}
            aria-label={approveName(consequence, count)}
            onClick={onApprove}
            className={`${styles.primary} ${styles.focus}`}
          >
            {approveLabel(count)}
          </button>
          <button
            type="button"
            aria-label={leaveName(consequence)}
            onClick={onLeave}
            className={`${styles.quiet} ${styles.focus}`}
          >
            {leaveLabel()}
          </button>
          <button
            type="button"
            id={showButtonId(consequence)}
            aria-expanded={listOpen}
            aria-controls={listId(consequence)}
            aria-label={showName(consequence, count, listOpen)}
            onClick={onToggle}
            className={`${styles.quiet} ${styles.focus}`}
          >
            {showLabel(count, listOpen)}
          </button>
        </div>
      ) : verdict ? (
        <div className={styles.actions}>
          <p
            id={settledGroupId(consequence)}
            tabIndex={-1}
            className={`${styles.settled} ${styles.focus}`}
          >
            {settledLine(consequence, verdict, members)}
          </p>
        </div>
      ) : null}
      {count > 0 ? (
        <div
          id={listId(consequence)}
          data-drawer={consequence}
          data-open={listOpen ? "true" : "false"}
          className={`${styles.drawer} ${styles.motion}`}
        >
          <div className={styles.clip} inert={listOpen ? undefined : true}>
            <ul className={styles.slips}>
              {members.map((item) => (
                <li key={item.id} className={styles.slip}>
                  <div className={styles.slipBody}>
                    <p className={styles.slipTitle}>{item.title}</p>
                    <p className={styles.slipMeta}>
                      <span className={styles.when}>{ordinal(item.arrived)} to arrive</span>
                      {" · "}
                      {item.detail}
                      {item.amount != null ? ` · ${formatMoney(item.amount)}` : null}
                    </p>
                  </div>
                  <button
                    type="button"
                    id={asideButtonId(item.id)}
                    aria-label={asideLabel(item.title)}
                    onClick={() => onAside(item.id)}
                    className={`${styles.textButton} ${styles.focus}`}
                  >
                    Set aside
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </li>
  );
}

function AsideCard({
  item,
  reason,
  setAsideByPerson,
  verdict,
  canPutBack,
  onApprove,
  onLeave,
  onPutBack,
}: {
  item: WaitingFlow;
  reason: string;
  setAsideByPerson: boolean;
  verdict: Verdict | undefined;
  canPutBack: boolean;
  onApprove: () => void;
  onLeave: () => void;
  onPutBack: () => void;
}) {
  return (
    <li className={styles.card}>
      <p className={styles.cardKicker}>{shareLabel(item.consequence)}</p>
      <h3 className={styles.cardTitle}>{item.title}</h3>
      <p className={styles.slipMeta}>{flowMeta(item)}</p>
      <p className={styles.reason}>{reason}</p>
      {verdict ? (
        <p
          id={settledItemId(item.id)}
          tabIndex={-1}
          className={`${styles.settled} ${styles.focus} ${styles.actions}`}
        >
          {exceptionSettledLine(verdict, item.title)}
        </p>
      ) : (
        <div className={styles.actions}>
          <button
            type="button"
            id={exceptionButtonId(item.id)}
            aria-label={oneApproveLabel(item.title)}
            onClick={onApprove}
            className={`${styles.primary} ${styles.focus}`}
          >
            Approve this one
          </button>
          <button
            type="button"
            aria-label={oneLeaveLabel(item.title)}
            onClick={onLeave}
            className={`${styles.quiet} ${styles.focus}`}
          >
            Leave this one
          </button>
          {setAsideByPerson && canPutBack ? (
            <button
              type="button"
              aria-label={putBackLabel(item.title)}
              onClick={onPutBack}
              className={`${styles.quiet} ${styles.focus}`}
            >
              Put back
            </button>
          ) : null}
        </div>
      )}
    </li>
  );
}
