"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import styles from "./quiet-approvals.module.css";
import {
  ACTIONS,
  GROUP_LABEL,
  GROUP_ORDER,
  INITIAL_QUEUE,
  approveButtonId,
  approveGroup,
  approveLabel,
  decideException,
  exceptionApproveLabel,
  exceptionButtonId,
  exceptionLeaveLabel,
  exceptionSettledLine,
  exceptionViews,
  fromGroupLabel,
  groupBlurb,
  headingId,
  isPristine,
  itemMeta,
  leaveGroup,
  leaveLabel,
  listId,
  membersOf,
  pullButtonId,
  pullLabel,
  pullOut,
  pulledNote,
  putBack,
  putBackLabel,
  putBackNote,
  settledLine,
  showButtonId,
  showLabel,
  summaryLine,
  type Consequence,
  type QueueState,
  type Verdict,
  type WaitingAction,
} from "./queue";

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";

const primary = `scroll-mt-4 max-w-full rounded-full bg-[var(--fg)] px-4 py-2.5 text-left text-sm font-medium text-[var(--bg)] ${focus}`;

const quiet = `scroll-mt-4 max-w-full rounded-full px-2 py-2 text-left text-sm text-[var(--accent)] ${focus}`;

export function QuietApprovalsScreen() {
  const [state, setState] = useState<QueueState>(INITIAL_QUEUE);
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
  const exceptionsHeading = `${baseId}-exceptions`;
  const exceptions = exceptionViews(ACTIONS, state);

  function onToggle(consequence: Consequence) {
    setOpen((current) => (current === consequence ? null : consequence));
  }

  function onGroupVerdict(consequence: Consequence, verdict: Verdict) {
    const group = membersOf(ACTIONS, state, consequence);
    const next =
      verdict === "approved"
        ? approveGroup(ACTIONS, state, consequence)
        : leaveGroup(ACTIONS, state, consequence);
    if (next === state) return;
    setState(next);
    setOpen((current) => (current === consequence ? null : current));
    setNote(settledLine(consequence, verdict, group));
    requestFocus(`quiet-settled-group-${consequence}`);
  }

  function onPull(id: string) {
    const item = ACTIONS.find((entry) => entry.id === id);
    if (!item) return;
    const group = membersOf(ACTIONS, state, item.consequence);
    const index = group.findIndex((entry) => entry.id === id);
    const next = pullOut(ACTIONS, state, id);
    if (next === state) return;
    setState(next);
    setNote(pulledNote(item.title));
    if (group.length <= 1) {
      requestFocus(headingId(item.consequence));
      return;
    }
    const neighbor = group[index + 1] ?? group[index - 1];
    if (neighbor) requestFocus(pullButtonId(neighbor.id));
  }

  function onPutBack(id: string) {
    const item = ACTIONS.find((entry) => entry.id === id);
    if (!item) return;
    const next = putBack(ACTIONS, state, id);
    if (next === state) return;
    setState(next);
    setNote(putBackNote(item.title));
    requestFocus(open === item.consequence ? pullButtonId(id) : showButtonId(item.consequence));
  }

  function onExceptionVerdict(id: string, verdict: Verdict) {
    const item = ACTIONS.find((entry) => entry.id === id);
    if (!item) return;
    const next = decideException(ACTIONS, state, id, verdict);
    if (next === state) return;
    setState(next);
    setNote(exceptionSettledLine(verdict, item.title));
    requestFocus(`quiet-settled-item-${id}`);
  }

  function onReset() {
    setState(INITIAL_QUEUE);
    setOpen(null);
    setNote("The queue is waiting again.");
    requestFocus(approveButtonId("visible"));
  }

  return (
    <div className="h-full overflow-auto">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-3">
          <p className="text-sm leading-relaxed text-[var(--fg-muted)]">
            An assistant on the workshop desk paused {ACTIONS.length} actions and is waiting.
            They are grouped by what an approval would do, not by the order they arrived. One
            decision covers a group. Anything that does not fit is pulled out, and that decision
            does not cover it.
          </p>
          <p className="text-sm tabular-nums leading-relaxed">{summaryLine(ACTIONS, state)}</p>
          <p role="status" aria-atomic="true" className="text-sm leading-relaxed">
            {note}
          </p>
        </div>

        <section aria-labelledby={groupsHeading} data-notice="quiet-groups" className="flex flex-col gap-3">
          <h2 id={groupsHeading} className="text-sm font-medium">
            One decision for each consequence
          </h2>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {GROUP_ORDER.map((consequence) => (
              <GroupCard
                key={consequence}
                consequence={consequence}
                members={membersOf(ACTIONS, state, consequence)}
                verdict={state.groups[consequence]}
                open={open === consequence}
                onToggle={() => onToggle(consequence)}
                onApprove={() => onGroupVerdict(consequence, "approved")}
                onLeave={() => onGroupVerdict(consequence, "left")}
                onPull={onPull}
              />
            ))}
          </ul>
        </section>

        <section aria-labelledby={exceptionsHeading} data-notice="quiet-pulled" className="flex flex-col gap-3">
          <div className="flex flex-col gap-2">
            <h2 id={exceptionsHeading} className="text-sm font-medium">
              Pulled out
            </h2>
            <p className="text-sm leading-relaxed text-[var(--fg-muted)]">
              These do not share a group&rsquo;s consequence. Each one is its own decision.
            </p>
          </div>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {exceptions.map((view) => (
              <ExceptionCard
                key={view.item.id}
                item={view.item}
                reason={view.reason}
                pulledByPerson={view.pulledByPerson}
                verdict={state.exceptions[view.item.id]}
                canPutBack={
                  view.pulledByPerson &&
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

        {isPristine(state) ? null : (
          <button type="button" id="quiet-reset" onClick={onReset} className={`self-start ${quiet}`}>
            Show the queue again
          </button>
        )}
      </div>
    </div>
  );
}

function GroupCard({
  consequence,
  members,
  verdict,
  open,
  onToggle,
  onApprove,
  onLeave,
  onPull,
}: {
  consequence: Consequence;
  members: readonly WaitingAction[];
  verdict: Verdict | undefined;
  open: boolean;
  onToggle: () => void;
  onApprove: () => void;
  onLeave: () => void;
  onPull: (id: string) => void;
}) {
  const waiting = verdict == null && members.length > 0;
  const listOpen = open && waiting;

  return (
    <li className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      <div className="p-4 sm:p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3
            id={headingId(consequence)}
            tabIndex={-1}
            className={`text-sm font-medium ${focus}`}
          >
            {GROUP_LABEL[consequence]}
          </h3>
          <p className="shrink-0 text-sm tabular-nums text-[var(--fg-muted)]">{members.length}</p>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
          {groupBlurb(consequence, members, verdict != null)}
        </p>
        {waiting ? (
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <button
              type="button"
              id={approveButtonId(consequence)}
              data-notice={consequence === "visible" ? "quiet-approve" : undefined}
              onClick={onApprove}
              className={primary}
            >
              {approveLabel(consequence, members.length)}
            </button>
            <button type="button" onClick={onLeave} className={quiet}>
              {leaveLabel(consequence)}
            </button>
            <button
              type="button"
              id={showButtonId(consequence)}
              data-notice={consequence === "visible" ? "quiet-show" : undefined}
              aria-expanded={listOpen}
              aria-controls={listId(consequence)}
              onClick={onToggle}
              className={quiet}
            >
              {showLabel(consequence, listOpen)}
            </button>
          </div>
        ) : verdict ? (
          <p
            id={`quiet-settled-group-${consequence}`}
            tabIndex={-1}
            className={`mt-4 text-sm leading-relaxed ${focus}`}
          >
            {settledLine(consequence, verdict, members)}
          </p>
        ) : null}
      </div>
      {members.length > 0 ? (
        <div
          id={listId(consequence)}
          data-drawer={consequence}
          data-open={listOpen ? "true" : "false"}
          className={`${styles.drawer} ${styles.motion}`}
        >
          <div className={styles.clip} inert={listOpen ? undefined : true}>
            <ul className="m-0 list-none border-t border-[var(--border)] px-4 py-1 sm:px-5">
              {members.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-4 border-b border-[var(--border)] py-3 last:border-b-0"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium leading-snug">{item.title}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-[var(--fg-muted)]">
                      {itemMeta(item)}
                    </p>
                  </div>
                  <button
                    type="button"
                    id={pullButtonId(item.id)}
                    aria-label={pullLabel(item.title)}
                    onClick={() => onPull(item.id)}
                    className={`shrink-0 ${quiet}`}
                  >
                    Pull out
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

function ExceptionCard({
  item,
  reason,
  pulledByPerson,
  verdict,
  canPutBack,
  onApprove,
  onLeave,
  onPutBack,
}: {
  item: WaitingAction;
  reason: string;
  pulledByPerson: boolean;
  verdict: Verdict | undefined;
  canPutBack: boolean;
  onApprove: () => void;
  onLeave: () => void;
  onPutBack: () => void;
}) {
  return (
    <li className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
      <p className="text-sm text-[var(--fg-muted)]">{fromGroupLabel(item.consequence)}</p>
      <h3 className="mt-1 text-sm font-medium leading-snug">{item.title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-[var(--fg-muted)]">{itemMeta(item)}</p>
      <p className="mt-3 text-sm leading-relaxed">{reason}</p>
      {verdict ? (
        <p
          id={`quiet-settled-item-${item.id}`}
          tabIndex={-1}
          className={`mt-4 text-sm leading-relaxed ${focus}`}
        >
          {exceptionSettledLine(verdict, item.title)}
        </p>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <button
            type="button"
            id={exceptionButtonId(item.id)}
            aria-label={exceptionApproveLabel(item.title)}
            onClick={onApprove}
            className={primary}
          >
            Approve this
          </button>
          <button
            type="button"
            aria-label={exceptionLeaveLabel(item.title)}
            onClick={onLeave}
            className={quiet}
          >
            Leave waiting
          </button>
          {pulledByPerson && canPutBack ? (
            <button
              type="button"
              aria-label={putBackLabel(item.title)}
              onClick={onPutBack}
              className={quiet}
            >
              Put back
            </button>
          ) : null}
        </div>
      )}
    </li>
  );
}
