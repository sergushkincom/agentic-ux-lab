"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";
import { notesFor, type NoticeNote } from "@/lib/notice";

const DOT = 44;
const CARD_WIDTH = 280;
const GAP = 8;

type Spot = {
  note: NoticeNote;
  index: number;
  x: number;
  y: number;
  visible: boolean;
};

type WhatToNoticeToggleProps = {
  on: boolean;
  onToggle: () => void;
};

export function WhatToNoticeToggle({ on, onToggle }: WhatToNoticeToggleProps) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      className="ml-auto shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm text-[var(--fg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      style={{ touchAction: "manipulation" }}
    >
      What to notice
    </button>
  );
}

type WhatToNoticeLayerProps = {
  slug: string;
  rootRef: RefObject<HTMLElement | null>;
};

export function WhatToNoticeLayer({ slug, rootRef }: WhatToNoticeLayerProps) {
  const notes = notesFor(slug);
  const titleId = useId();
  const bodyId = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dotRefs = useRef(new Map<string, HTMLButtonElement>());
  const [spots, setSpots] = useState<Spot[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [cardStyle, setCardStyle] = useState<CSSProperties>({});
  const highlighted = useRef<HTMLElement | null>(null);

  const measure = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    const rootRect = root.getBoundingClientRect();
    const next: Spot[] = notes.map((note, index) => {
      const target = root.querySelector<HTMLElement>(`[data-notice="${note.id}"]`);
      if (!target) {
        return { note, index, x: 0, y: 0, visible: false };
      }
      const rect = target.getBoundingClientRect();
      const missing = rect.width < 2 || rect.height < 2;
      const offscreen =
        rect.bottom < rootRect.top + 8 ||
        rect.top > rootRect.bottom - 8 ||
        rect.right < rootRect.left + 8 ||
        rect.left > rootRect.right - 8;
      const x = clamp(rect.right - rootRect.left - DOT / 2, 4, rootRect.width - DOT - 4);
      const y = clamp(rect.top - rootRect.top - DOT / 2, 4, rootRect.height - DOT - 4);
      return { note, index, x, y, visible: !missing && !offscreen };
    });
    spreadOverlaps(next, rootRect.width, rootRect.height);
    setSpots((current) => (sameSpots(current, next) ? current : next));
  }, [notes, rootRef]);

  useEffect(() => {
    measure();
    const root = rootRef.current;
    if (!root) return;

    const onScroll = () => measure();
    root.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);

    const observer = new MutationObserver(() => measure());
    observer.observe(root, { subtree: true, childList: true, attributes: true });

    let frame = 0;
    const tick = () => {
      measure();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      root.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [measure, rootRef]);

  const clearHighlight = useCallback(() => {
    if (highlighted.current) {
      highlighted.current.classList.remove("notice-highlight");
      highlighted.current = null;
    }
  }, []);

  const closeNote = useCallback(
    (restoreFocus: boolean) => {
      const previous = openId;
      setOpenId(null);
      clearHighlight();
      if (restoreFocus && previous) {
        dotRefs.current.get(previous)?.focus();
      }
    },
    [clearHighlight, openId],
  );

  const openNote = useCallback(
    (id: string) => {
      const root = rootRef.current;
      const target = root?.querySelector<HTMLElement>(`[data-notice="${id}"]`);
      clearHighlight();
      if (target) {
        target.classList.add("notice-highlight");
        highlighted.current = target;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({ block: "nearest", inline: "nearest", behavior: reduced ? "auto" : "smooth" });
      }
      setOpenId(id);
    },
    [clearHighlight, rootRef],
  );

  useEffect(() => {
    return () => clearHighlight();
  }, [clearHighlight]);

  useEffect(() => {
    if (!openId) return;
    closeRef.current?.focus();
  }, [openId]);

  useEffect(() => {
    if (!openId) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      closeNote(true);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [closeNote, openId]);

  useEffect(() => {
    if (!openId) return;
    const spot = spots.find((entry) => entry.note.id === openId);
    const root = rootRef.current;
    if (!spot || !root) return;
    const rootRect = root.getBoundingClientRect();
    let left = spot.x + DOT + GAP;
    let top = spot.y;
    if (left + CARD_WIDTH > rootRect.width - 8) {
      left = spot.x - CARD_WIDTH - GAP;
    }
    left = clamp(left, 8, Math.max(8, rootRect.width - CARD_WIDTH - 8));
    top = clamp(top, 8, Math.max(8, rootRect.height - 160));
    setCardStyle({ left, top, width: CARD_WIDTH });
  }, [openId, rootRef, spots]);

  const openSpot = spots.find((entry) => entry.note.id === openId) ?? null;
  const visibleSpots = spots.filter((spot) => spot.visible);

  return (
    <div className="notice-layer" aria-live="polite">
      <p className="sr-only">
        What to notice is on. {visibleSpots.length} numbered marks sit on this prototype.
        Open a mark for a short note. Escape closes the note.
      </p>
      {visibleSpots.map((spot) => (
        <button
          key={spot.note.id}
          type="button"
          ref={(node) => {
            if (node) dotRefs.current.set(spot.note.id, node);
            else dotRefs.current.delete(spot.note.id);
          }}
          className="notice-dot"
          style={{ left: spot.x, top: spot.y, touchAction: "manipulation" }}
          aria-expanded={openId === spot.note.id}
          aria-controls={openId === spot.note.id ? titleId : undefined}
          aria-label={`${spot.index + 1}. ${spot.note.title}`}
          onClick={() => (openId === spot.note.id ? closeNote(true) : openNote(spot.note.id))}
        >
          <span className="notice-dot__pulse" aria-hidden="true" />
          <span className="notice-dot__num">{spot.index + 1}</span>
        </button>
      ))}
      {openSpot ? (
        <div
          ref={cardRef}
          role="dialog"
          aria-modal="false"
          aria-labelledby={titleId}
          aria-describedby={bodyId}
          className="notice-card"
          style={cardStyle}
        >
          <p id={titleId} className="notice-card__title">
            {openSpot.index + 1}. {openSpot.note.title}
          </p>
          <p id={bodyId} className="notice-card__body">
            {openSpot.note.body}
          </p>
          <button
            ref={closeRef}
            type="button"
            className="notice-card__close"
            onClick={() => closeNote(true)}
          >
            Close
          </button>
        </div>
      ) : null}
    </div>
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function spreadOverlaps(spots: Spot[], width: number, height: number) {
  const visible = spots.filter((spot) => spot.visible);
  for (let i = 0; i < visible.length; i += 1) {
    for (let j = 0; j < i; j += 1) {
      const a = visible[i];
      const b = visible[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      if (dx * dx + dy * dy >= 44 * 44) continue;
      a.x = clamp(b.x - 36, 4, width - DOT - 4);
      a.y = clamp(b.y + 36, 4, height - DOT - 4);
    }
  }
}

function sameSpots(a: Spot[], b: Spot[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((spot, index) => {
    const other = b[index];
    return (
      other != null &&
      spot.note.id === other.note.id &&
      spot.visible === other.visible &&
      spot.x === other.x &&
      spot.y === other.y
    );
  });
}
