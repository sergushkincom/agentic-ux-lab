"use client";

import { useEffect, useId, useRef, useState } from "react";
import styles from "./silent-approvals.module.css";
import {
  QUEUE_PROMPT,
  clickThroughDigest,
  queueHeadline,
  queueOrder,
  queueToggleLabel,
  type WaitingFlow,
} from "./flows";

export const QUEUE_TOGGLE_ID = "silent-queue-toggle";
export const QUEUE_PANEL_ID = "silent-queue-panel";

/**
 * The problem, shown before the answer: the same flows as an arrival-order
 * queue of identical confirms. Read-only on purpose. The Confirm marks are
 * drawn, not buttons, so this view can never approve anything.
 */
export function ArrivalQueue({ items }: { items: readonly WaitingFlow[] }) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const headingId = useId();
  const digestId = useId();
  const rows = queueOrder(items);
  const digest = clickThroughDigest(items);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const toggle = document.getElementById(QUEUE_TOGGLE_ID);
      const active = document.activeElement;
      const inside = panelRef.current?.contains(active) || active === toggle;
      if (!inside) return;
      // Capture phase, so the desk's own Escape (for open slips) does not also run.
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      toggle?.focus();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open]);

  return (
    <section aria-labelledby={headingId} className={styles.queue}>
      <h2 id={headingId} className={styles.sectionTitle}>
        The same flows, as a queue
      </h2>
      <p className={styles.queueHeadline}>{queueHeadline(items)}</p>
      <button
        type="button"
        id={QUEUE_TOGGLE_ID}
        aria-expanded={open}
        aria-controls={QUEUE_PANEL_ID}
        onClick={() => setOpen((value) => !value)}
        className={`${styles.quiet} ${styles.focus}`}
      >
        {queueToggleLabel(items.length, open)}
      </button>
      <div
        id={QUEUE_PANEL_ID}
        data-drawer="queue"
        data-open={open ? "true" : "false"}
        className={`${styles.drawer} ${styles.motion}`}
      >
        <div ref={panelRef} className={styles.clip} inert={open ? undefined : true}>
          <div className={styles.queueBody}>
            <h3 id={digestId} className={styles.queueSubhead}>
              A yes on every card, in this order, would mean
            </h3>
            <ul aria-labelledby={digestId} className={styles.digest}>
              {digest.map((line) => (
                <li
                  key={line.key}
                  data-misfit={line.misfit ? "true" : "false"}
                  className={styles.digestLine}
                >
                  {line.text}
                </li>
              ))}
            </ul>
            <p className={styles.sectionNote}>
              Read only. Every card below looks the same, which is the problem. The desk
              further down decides the same flows by what a yes would do.
            </p>
            <ol
              aria-label="Waiting flows in arrival order"
              tabIndex={0}
              className={`${styles.queueList} ${styles.focus}`}
            >
              {rows.map((row) => (
                <li key={row.item.id} className={styles.queueRow}>
                  <span className={styles.when} aria-hidden="true">
                    {row.position.toString().padStart(2, "0")}
                  </span>
                  <span className={styles.queueText}>
                    <span className={styles.queuePrompt}>{QUEUE_PROMPT}</span>
                    <span className={styles.queueTitle}>{row.item.title}</span>
                  </span>
                  <span className={styles.fakeConfirm} aria-hidden="true">
                    Confirm
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
