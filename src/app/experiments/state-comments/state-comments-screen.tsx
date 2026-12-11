"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import {
  SEEDED_COMMENTS,
  readStoredComments,
  writeStoredComments,
  type PrototypeComment,
} from "./comments-store";
import styles from "./comments-motion.module.css";
import {
  DEFAULT_STATE,
  FRAME_WIDTH_VALUES,
  STEP_VALUES,
  formatStateChip,
  normalizeState,
  parseCommentIdFromSearch,
  parseStateFromSearch,
  serializeStateToSearch,
  type PrototypeFrameWidth,
  type PrototypeState,
  type PrototypeStep,
} from "./url-state";

const PEOPLE = [
  { name: "Ava Patel", role: "Product" },
  { name: "Maya Chen", role: "Research" },
  { name: "Noah Rivera", role: "Support" },
] as const;

const TIME_SLOTS = [
  { value: "09:30", hint: "Early" },
  { value: "10:30", hint: "Morning" },
  { value: "11:00", hint: "Late am" },
  { value: "14:30", hint: "Afternoon" },
  { value: "16:00", hint: "Late" },
] as const;

const STEP_LABEL: Record<PrototypeStep, string> = {
  1: "Person",
  2: "Time",
  3: "Confirm",
};

function createCommentId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `comment-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function sameState(a: PrototypeState, b: PrototypeState): boolean {
  return a.step === b.step && a.picker === b.picker && a.width === b.width;
}

/** Matches the CSS breakpoint where the comments panel leaves the side and becomes a sheet. */
const SHEET_QUERY = "(max-width: 879px)";

function radioKeyDown<T extends string | number>(
  event: KeyboardEvent,
  values: readonly T[],
  current: T,
  onSelect: (value: T) => void,
  focusTarget: (value: T) => void,
) {
  const key = event.key;
  if (key !== "ArrowRight" && key !== "ArrowLeft" && key !== "ArrowUp" && key !== "ArrowDown" && key !== "Home" && key !== "End") {
    return;
  }
  event.preventDefault();
  const index = Math.max(0, values.indexOf(current));
  let next = index;
  if (key === "ArrowRight" || key === "ArrowDown") next = (index + 1) % values.length;
  else if (key === "ArrowLeft" || key === "ArrowUp") next = (index - 1 + values.length) % values.length;
  else if (key === "Home") next = 0;
  else next = values.length - 1;
  const value = values[next];
  onSelect(value);
  requestAnimationFrame(() => focusTarget(value));
}

export function StateCommentsScreen() {
  const reducedMotion = useReducedMotion();
  const [prototypeState, setPrototypeState] = useState<PrototypeState>(DEFAULT_STATE);
  const [comments, setComments] = useState<PrototypeComment[]>(SEEDED_COMMENTS);
  const [draftComment, setDraftComment] = useState("");
  const [hideResolved, setHideResolved] = useState(false);
  const [copyFeedbackId, setCopyFeedbackId] = useState<string | null>(null);
  const [freshId, setFreshId] = useState<string | null>(null);
  const [selectedPerson, setSelectedPerson] = useState<string>(PEOPLE[0].name);
  const [selectedTime, setSelectedTime] = useState<string>(TIME_SLOTS[1].value);
  const [held, setHeld] = useState(false);
  const [urlStateReady, setUrlStateReady] = useState(false);
  const [commentsStoreReady, setCommentsStoreReady] = useState(false);
  const [motionOn, setMotionOn] = useState(false);
  const [liveMessage, setLiveMessage] = useState("");
  // `?c=<id>` from the address bar, waiting for the comments store to load.
  const [pendingLinkId, setPendingLinkId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [linkMissing, setLinkMissing] = useState(false);
  const [scrollToId, setScrollToId] = useState<string | null>(null);
  // null until the first matchMedia read, so the first paint already has the right panel.
  const [isPhone, setIsPhone] = useState<boolean | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const notesHeadingId = useId();
  const commentFieldId = useId();
  const stampId = useId();
  const pickerId = useId();
  const deviceRef = useRef<HTMLDivElement>(null);
  const matScrollRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const widthRefs = useRef(new Map<PrototypeFrameWidth, HTMLButtonElement>());
  const stepRefs = useRef(new Map<PrototypeStep, HTMLButtonElement>());
  const personRefs = useRef(new Map<string, HTMLButtonElement>());
  const chipRefs = useRef(new Map<string, HTMLButtonElement>());
  const sheetRef = useRef<HTMLDialogElement>(null);
  const notesHeadingRef = useRef<HTMLHeadingElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);

  const ready = urlStateReady && commentsStoreReady && isPhone !== null;

  // The selection only holds while the frame still shows that comment's state.
  const selectedComment = useMemo(() => {
    const found = comments.find((comment) => comment.id === selectedId);
    return found && sameState(found.state, prototypeState) ? found : null;
  }, [comments, selectedId, prototypeState]);

  useEffect(() => {
    const restored = parseStateFromSearch(window.location.search);
    setPrototypeState(restored);
    setPendingLinkId(parseCommentIdFromSearch(window.location.search));
    setUrlStateReady(true);
  }, []);

  useEffect(() => {
    if (!urlStateReady) return;
    const linkId = selectedComment?.id ?? pendingLinkId;
    const nextSearch = `?${serializeStateToSearch(prototypeState, linkId)}`;
    if (window.location.search !== nextSearch) {
      window.history.replaceState({}, "", `${window.location.pathname}${nextSearch}`);
    }
  }, [prototypeState, selectedComment, pendingLinkId, urlStateReady]);

  // Resolve `?c=` once comments are loaded: the comment's own state wins over the
  // rest of the link, because the comment is the more specific pointer.
  useEffect(() => {
    if (!urlStateReady || !commentsStoreReady || !pendingLinkId) return;
    const target = comments.find((comment) => comment.id === pendingLinkId);
    setPendingLinkId(null);
    if (!target) {
      setLinkMissing(true);
      setLiveMessage("The linked comment is not saved in this browser. The frame is restored from the link.");
      return;
    }
    setPrototypeState(normalizeState(target.state));
    setSelectedId(target.id);
    setScrollToId(target.id);
    setLiveMessage(`Opened the linked comment on ${formatStateChip(target.state)}.`);
  }, [urlStateReady, commentsStoreReady, pendingLinkId, comments]);

  // Drop a selection the frame has moved away from, so the URL never points at
  // a comment while showing a different state.
  useEffect(() => {
    if (selectedId && !selectedComment) setSelectedId(null);
  }, [selectedId, selectedComment]);

  // On a phone the list lives in the sheet: wait until it is open, then scroll.
  useEffect(() => {
    if (!scrollToId || !ready) return;
    if (isPhone && !sheetOpen) return;
    const row = document.querySelector<HTMLElement>(`[data-comment-id="${CSS.escape(scrollToId)}"]`);
    row?.scrollIntoView({ block: "nearest", behavior: reducedMotion ? "auto" : "smooth" });
    setScrollToId(null);
  }, [scrollToId, ready, isPhone, sheetOpen, reducedMotion]);

  // The sheet exists only below the side-panel breakpoint: close it when the window grows.
  useEffect(() => {
    const query = window.matchMedia(SHEET_QUERY);
    const sync = () => {
      setIsPhone(query.matches);
      if (!query.matches) setSheetOpen(false);
    };
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  // showModal() makes everything outside the sheet inert (the frame, the controls and
  // the site header), adds the backdrop and turns Esc into a close request.
  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet || !sheetOpen || sheet.open) return;
    sheet.showModal();
    notesHeadingRef.current?.focus({ preventScroll: true });
  }, [sheetOpen]);

  useEffect(() => {
    const stored = readStoredComments(window.localStorage);
    if (stored) setComments(stored);
    setCommentsStoreReady(true);
  }, []);

  useEffect(() => {
    if (!commentsStoreReady) return;
    writeStoredComments(window.localStorage, comments);
  }, [comments, commentsStoreReady]);

  useEffect(() => {
    if (!ready) return;
    const id = window.requestAnimationFrame(() => setMotionOn(true));
    return () => window.cancelAnimationFrame(id);
  }, [ready]);

  useEffect(() => {
    if (prototypeState.picker !== "open" || sheetOpen) return;
    const closeOnEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setPrototypeState((prev) => ({ ...prev, picker: "closed" }));
      triggerRef.current?.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [prototypeState.picker, sheetOpen]);

  useEffect(() => {
    const scroller = matScrollRef.current;
    const frame = deviceRef.current;
    if (!scroller || !frame) return;
    const align = () => {
      const scrollerBox = scroller.getBoundingClientRect();
      const frameBox = frame.getBoundingClientRect();
      const delta = frameBox.left - scrollerBox.left - (scrollerBox.width - frameBox.width) / 2;
      if (Math.abs(delta) > 1) scroller.scrollLeft += delta;
    };
    align();
    let followUp = 0;
    const first = window.requestAnimationFrame(() => {
      followUp = window.requestAnimationFrame(align);
    });
    frame.addEventListener("transitionend", align);
    return () => {
      window.cancelAnimationFrame(first);
      window.cancelAnimationFrame(followUp);
      frame.removeEventListener("transitionend", align);
    };
  }, [prototypeState.width, ready]);

  useEffect(() => {
    if (!copyFeedbackId) return;
    const timeout = window.setTimeout(() => setCopyFeedbackId(null), 1_500);
    return () => window.clearTimeout(timeout);
  }, [copyFeedbackId]);

  useEffect(() => {
    if (!freshId) return;
    const timeout = window.setTimeout(() => setFreshId(null), 2_500);
    return () => window.clearTimeout(timeout);
  }, [freshId]);

  const visibleComments = useMemo(
    () => (hideResolved ? comments.filter((comment) => !comment.resolved) : comments),
    [comments, hideResolved],
  );

  const armPulse = () => {
    const el = deviceRef.current;
    if (!el || reducedMotion) return;
    el.classList.remove(styles.pulse);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        el.classList.add(styles.pulse);
      });
    });
  };

  const setStep = (step: PrototypeStep) => {
    setHeld(false);
    setPrototypeState((prev) => ({
      ...prev,
      step,
      picker: step === 2 ? prev.picker : "closed",
    }));
  };

  const setWidth = (width: PrototypeFrameWidth) => {
    setPrototypeState((prev) => ({ ...prev, width }));
  };

  const setPicker = (picker: PrototypeState["picker"]) => {
    setPrototypeState((prev) => ({ ...prev, picker }));
  };

  const handleAddComment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draftComment.trim();
    if (!text) return;

    const snapshot = normalizeState(prototypeState);
    const nextComment: PrototypeComment = {
      id: createCommentId(),
      text,
      state: snapshot,
      resolved: false,
      createdAt: new Date().toISOString(),
    };

    setFreshId(nextComment.id);
    setSelectedId(nextComment.id);
    setLinkMissing(false);
    setComments((prev) => [nextComment, ...prev]);
    setDraftComment("");
    setLiveMessage("Comment added for this frame.");
  };

  const toggleResolved = (id: string) => {
    setComments((prev) =>
      prev.map((comment) =>
        comment.id === id ? { ...comment, resolved: !comment.resolved } : comment,
      ),
    );
  };

  const openSheet = () => {
    setSheetOpen(true);
    if (selectedComment) setScrollToId(selectedComment.id);
  };

  // Update state right away (the dialog's close event fires a task later), then close it.
  const closeSheet = () => {
    setSheetOpen(false);
    const sheet = sheetRef.current;
    if (sheet?.open) sheet.close();
  };

  // Fires for the Close button, Esc and a tap on the backdrop alike.
  const onSheetClosed = () => {
    setSheetOpen(false);
    launcherRef.current?.focus({ preventScroll: true });
  };

  const restoreComment = (comment: PrototypeComment) => {
    const next = normalizeState(comment.state);
    setHeld(false);
    setPrototypeState(next);
    setSelectedId(comment.id);
    setLinkMissing(false);
    setLiveMessage(`Frame set to ${formatStateChip(next)}.`);
    armPulse();
    // On a phone, step out of the sheet so the restored frame is what you see.
    if (sheetOpen) closeSheet();
  };

  const copyCommentLink = async (state: PrototypeState, commentId: string) => {
    const url = `${window.location.origin}${window.location.pathname}?${serializeStateToSearch(state, commentId)}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setCopyFeedbackId(commentId);
        setLiveMessage("State link copied to clipboard.");
        return;
      }
    } catch {
      // Fall back to a temporary textarea when clipboard API is unavailable or denied.
    }

    const textarea = document.createElement("textarea");
    textarea.value = url;
    textarea.setAttribute("readonly", "true");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    document.body.append(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
    setCopyFeedbackId(commentId);
    setLiveMessage("State link copied to clipboard.");
  };

  const chooseTime = (slot: string) => {
    setSelectedTime(slot);
    setPicker("closed");
    triggerRef.current?.focus({ preventScroll: true });
  };

  const onChipKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft" && event.key !== "Home" && event.key !== "End") {
      return;
    }
    event.preventDefault();
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % TIME_SLOTS.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + TIME_SLOTS.length) % TIME_SLOTS.length;
    else if (event.key === "Home") next = 0;
    else next = TIME_SLOTS.length - 1;
    const slot = TIME_SLOTS[next].value;
    chipRefs.current.get(slot)?.focus({ preventScroll: true });
  };

  const openCount = comments.filter((comment) => !comment.resolved).length;

  const notesBody = (
    <>
      <div className={styles.notesHead}>
        <h2 id={notesHeadingId} ref={notesHeadingRef} tabIndex={-1}>
          Comments
        </h2>
        <div className={styles.notesHeadActions}>
          <label className={styles.filter}>
            <input
              type="checkbox"
              checked={hideResolved}
              onChange={(event) => setHideResolved(event.target.checked)}
            />
            Hide resolved
          </label>
          {isPhone ? (
            <button type="button" className={styles.closeBtn} onClick={closeSheet}>
              Close<span className="sr-only"> comments</span>
            </button>
          ) : null}
        </div>
      </div>

      {linkMissing ? (
        <p className={styles.linkNote} data-link-missing>
          The linked comment isn&rsquo;t saved in this browser, so only its frame opened. Comments
          live in each browser&rsquo;s storage.
        </p>
      ) : null}

      <form className={styles.composer} onSubmit={handleAddComment}>
        <label htmlFor={commentFieldId}>Add comment</label>
        <p className={`${styles.stamp} ${styles.liveStamp}`} id={stampId}>
          <span className={styles.pin} aria-hidden="true" />
          {formatStateChip(prototypeState)}
        </p>
        <textarea
          id={commentFieldId}
          className={styles.field}
          value={draftComment}
          onChange={(event) => setDraftComment(event.target.value)}
          rows={3}
          aria-describedby={stampId}
          placeholder="What should the next person see in this frame?"
        />
        <button className={styles.submit} type="submit" disabled={!draftComment.trim()}>
          Add comment
        </button>
      </form>

      <ul className={styles.list}>
        {visibleComments.length === 0 ? (
          <EmptyFilter filtered={hideResolved} onShowResolved={() => setHideResolved(false)} />
        ) : null}
        {visibleComments.map((comment, index) => (
          <CommentItem
            key={comment.id}
            comment={comment}
            arriving={comment.id === freshId}
            reducedMotion={reducedMotion}
            spaced={index < visibleComments.length - 1}
            copied={copyFeedbackId === comment.id}
            matched={sameState(comment.state, prototypeState)}
            selected={selectedComment?.id === comment.id}
            onRestore={restoreComment}
            onToggleResolved={toggleResolved}
            onCopyLink={copyCommentLink}
          />
        ))}
      </ul>
    </>
  );

  return (
    <div className={styles.page}>
      <div
        className={styles.layout}
        data-ready={ready ? "true" : "false"}
        data-motion={motionOn ? "true" : "false"}
      >
        <section className={styles.stage}>
          <p className={styles.lede}>
            Open a note to stand in the frame it was written on: the step, the picker, and the width.
          </p>

          <div className={styles.controls}>
            <div>
              <p className={styles.controlLabel} id="step-label">
                Step
              </p>
              <div className={styles.radios} role="radiogroup" aria-labelledby="step-label">
                {STEP_VALUES.map((step) => (
                  <button
                    key={step}
                    type="button"
                    role="radio"
                    aria-checked={prototypeState.step === step}
                    aria-label={`Step ${step}, ${STEP_LABEL[step]}`}
                    tabIndex={prototypeState.step === step ? 0 : -1}
                    className={styles.radio}
                    ref={(node) => {
                      if (node) stepRefs.current.set(step, node);
                      else stepRefs.current.delete(step);
                    }}
                    onClick={() => setStep(step)}
                    onKeyDown={(event) =>
                      radioKeyDown(event, STEP_VALUES, prototypeState.step, setStep, (value) =>
                        stepRefs.current.get(value)?.focus(),
                      )
                    }
                  >
                    {step} {STEP_LABEL[step]}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className={styles.controlLabel} id="width-label">
                Width
              </p>
              <div className={styles.radios} role="radiogroup" aria-labelledby="width-label">
                {FRAME_WIDTH_VALUES.map((width) => (
                  <button
                    key={width}
                    type="button"
                    role="radio"
                    aria-checked={prototypeState.width === width}
                    aria-label={`${width} pixels`}
                    tabIndex={prototypeState.width === width ? 0 : -1}
                    className={styles.radio}
                    ref={(node) => {
                      if (node) widthRefs.current.set(width, node);
                      else widthRefs.current.delete(width);
                    }}
                    onClick={() => setWidth(width)}
                    onKeyDown={(event) =>
                      radioKeyDown(event, FRAME_WIDTH_VALUES, prototypeState.width, setWidth, (value) =>
                        widthRefs.current.get(value)?.focus(),
                      )
                    }
                  >
                    <span
                      className={styles.gateMark}
                      style={{ width: Math.round((width / 1280) * 36) + 8 }}
                      aria-hidden="true"
                    />
                    {width}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className={styles.matScroll} ref={matScrollRef}>
            <div className={styles.mat}>
              <div className={styles.crop}>
                <span className={`${styles.mark} ${styles.markTL}`} aria-hidden="true" />
                <span className={`${styles.mark} ${styles.markTR}`} aria-hidden="true" />
                <span className={`${styles.mark} ${styles.markBL}`} aria-hidden="true" />
                <span className={`${styles.mark} ${styles.markBR}`} aria-hidden="true" />
                <div
                  className={styles.device}
                  data-frame
                  data-width={prototypeState.width}
                  role="region"
                  aria-label="Prototype frame"
                  ref={deviceRef}
                  style={{ width: prototypeState.width }}
                >
                  <div className={styles.bezel}>
                    <span>
                      {prototypeState.step} / 3
                    </span>
                    <strong>Book a meeting</strong>
                    <span>{prototypeState.width} px</span>
                  </div>
                  <div className={styles.screen}>
                    <MeetingStep
                      state={prototypeState}
                      selectedPerson={selectedPerson}
                      selectedTime={selectedTime}
                      held={held}
                      pickerId={pickerId}
                      triggerRef={triggerRef}
                      chipRefs={chipRefs}
                      onPerson={setSelectedPerson}
                      onStep={setStep}
                      onPicker={setPicker}
                      onChooseTime={chooseTime}
                      onChipKeyDown={onChipKeyDown}
                      onHold={() => setHeld(true)}
                      personRefs={personRefs}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {isPhone ? null : (
          <aside className={styles.notes} data-notes aria-labelledby={notesHeadingId}>
            <div className={styles.notesCard}>{notesBody}</div>
          </aside>
        )}
      </div>
      {isPhone ? (
        <>
          <button
            type="button"
            ref={launcherRef}
            className={styles.launcher}
            data-launcher
            aria-haspopup="dialog"
            aria-expanded={sheetOpen}
            onClick={openSheet}
          >
            <span className={styles.launcherText}>
              {selectedComment ? (
                <>
                  <span className="sr-only">Comments, showing: </span>
                  {selectedComment.text}
                </>
              ) : linkMissing ? (
                "Comments · linked note not saved here"
              ) : (
                "Comments"
              )}
            </span>{" "}
            <span className={styles.launcherCount}>{openCount} open</span>
          </button>
          <dialog
            ref={sheetRef}
            className={styles.sheet}
            data-notes
            data-sheet
            aria-labelledby={notesHeadingId}
            onClose={onSheetClosed}
            onClick={(event) => {
              // The dialog box itself has no padding, so a click that lands on it
              // (not on its content) is a click on the backdrop.
              if (event.target === event.currentTarget) closeSheet();
            }}
          >
            <span className={styles.grabber} aria-hidden="true" />
            <div className={styles.sheetBody}>{sheetOpen ? notesBody : null}</div>
          </dialog>
        </>
      ) : null}
      <p className="sr-only" aria-live="polite">
        {liveMessage}
      </p>
    </div>
  );
}

function MeetingStep({
  state,
  selectedPerson,
  selectedTime,
  held,
  pickerId,
  triggerRef,
  chipRefs,
  personRefs,
  onPerson,
  onStep,
  onPicker,
  onChooseTime,
  onChipKeyDown,
  onHold,
}: {
  state: PrototypeState;
  selectedPerson: string;
  selectedTime: string;
  held: boolean;
  pickerId: string;
  triggerRef: RefObject<HTMLButtonElement | null>;
  chipRefs: RefObject<Map<string, HTMLButtonElement>>;
  personRefs: RefObject<Map<string, HTMLButtonElement>>;
  onPerson: (name: string) => void;
  onStep: (step: PrototypeStep) => void;
  onPicker: (picker: PrototypeState["picker"]) => void;
  onChooseTime: (slot: string) => void;
  onChipKeyDown: (event: KeyboardEvent<HTMLButtonElement>, index: number) => void;
  onHold: () => void;
}) {
  const personNames = PEOPLE.map((person) => person.name);

  return (
    <>
      {state.step === 1 ? (
        <div className={styles.pad}>
          <p className={styles.kicker}>Step 1</p>
          <h3 className={styles.stepTitle}>Who is it with?</h3>
          <div className={styles.personList} role="radiogroup" aria-label="Person">
            {PEOPLE.map((person) => (
              <button
                key={person.name}
                type="button"
                role="radio"
                aria-checked={selectedPerson === person.name}
                tabIndex={selectedPerson === person.name ? 0 : -1}
                className={styles.person}
                ref={(node) => {
                  if (node) personRefs.current.set(person.name, node);
                  else personRefs.current.delete(person.name);
                }}
                onClick={() => onPerson(person.name)}
                onKeyDown={(event) =>
                  radioKeyDown(event, personNames, selectedPerson, onPerson, (value) =>
                    personRefs.current.get(value)?.focus(),
                  )
                }
              >
                <span className={styles.personName}>{person.name}</span>
                <span className={styles.personRole}>{person.role}</span>
              </button>
            ))}
          </div>
          <div className={styles.nav}>
            <button type="button" className={styles.primary} onClick={() => onStep(2)}>
              Continue
            </button>
          </div>
        </div>
      ) : null}

      {state.step === 2 ? (
        <>
          <div className={styles.pad}>
            <p className={styles.kicker}>Step 2</p>
            <h3 className={styles.stepTitle}>When should it be?</h3>
            <div className={styles.timeRow}>
              <p className={styles.clock}>{selectedTime}</p>
              <button
                type="button"
                className={styles.pickerToggle}
                ref={triggerRef}
                aria-expanded={state.picker === "open"}
                aria-controls={pickerId}
                onClick={() => onPicker(state.picker === "open" ? "closed" : "open")}
              >
                {state.picker === "open" ? "Close picker" : "Open picker"}
              </button>
            </div>
          </div>
          <div className={styles.picker} data-open={state.picker === "open" ? "true" : "false"}>
            <div className={styles.pickerClip}>
              {state.picker === "open" ? (
                <div
                  className={styles.track}
                  id={pickerId}
                  role="listbox"
                  aria-label="Time slots"
                  aria-orientation="horizontal"
                  data-picker-track
                >
                  {TIME_SLOTS.map((slot, index) => (
                    <button
                      key={slot.value}
                      type="button"
                      role="option"
                      aria-selected={slot.value === selectedTime}
                      tabIndex={slot.value === selectedTime ? 0 : -1}
                      className={styles.chip}
                      ref={(node) => {
                        if (node) chipRefs.current.set(slot.value, node);
                        else chipRefs.current.delete(slot.value);
                      }}
                      onClick={() => onChooseTime(slot.value)}
                      onKeyDown={(event) => onChipKeyDown(event, index)}
                    >
                      <span className={styles.chipTime}>{slot.value}</span>
                      <span className={styles.chipHint}>{slot.hint}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div id={pickerId} hidden />
              )}
            </div>
          </div>
          <div className={styles.pad}>
            <div className={styles.nav}>
              <button type="button" className={styles.quiet} onClick={() => onStep(1)}>
                Back
              </button>
              <button type="button" className={styles.primary} onClick={() => onStep(3)}>
                Continue
              </button>
            </div>
          </div>
        </>
      ) : null}

      {state.step === 3 ? (
        <div className={styles.pad}>
          <p className={styles.kicker}>Step 3</p>
          <h3 className={styles.stepTitle}>Confirm</h3>
          <div className={styles.personList}>
            <p className={styles.personName}>{selectedPerson}</p>
            <p className={styles.clock}>{selectedTime}</p>
          </div>
          <div className={styles.nav}>
            <button type="button" className={styles.quiet} onClick={() => onStep(2)}>
              Back
            </button>
            <button type="button" className={styles.primary} onClick={onHold}>
              Confirm meeting
            </button>
          </div>
          {held ? (
            <p className={styles.held}>
              Noted for {selectedPerson} at {selectedTime}. Nothing is sent.
            </p>
          ) : null}
        </div>
      ) : null}
    </>
  );
}

function useArriveOpen(arriving: boolean, reduced: boolean): boolean {
  const [open, setOpen] = useState(!arriving || reduced);

  useEffect(() => {
    if (!arriving || reduced) {
      setOpen(true);
      return;
    }

    setOpen(false);
    let followUp = 0;
    const first = window.requestAnimationFrame(() => {
      followUp = window.requestAnimationFrame(() => setOpen(true));
    });

    return () => {
      window.cancelAnimationFrame(first);
      window.cancelAnimationFrame(followUp);
    };
  }, [arriving, reduced]);

  return open;
}

function EmptyFilter({
  filtered,
  onShowResolved,
}: {
  filtered: boolean;
  onShowResolved: () => void;
}) {
  return (
    <li role="status" className={styles.empty}>
      <EmptyCommentsIcon />
      <p>{filtered ? "No open comments." : "No comments yet."}</p>
      {filtered ? (
        <button type="button" className={styles.textBtn} onClick={onShowResolved}>
          Show resolved
        </button>
      ) : null}
    </li>
  );
}

function EmptyCommentsIcon() {
  return (
    <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" fill="none">
      <rect x="5.5" y="6.5" width="21" height="14" rx="3.5" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M12 26.5 14.8 20.5H20"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CommentItem({
  comment,
  arriving,
  reducedMotion,
  spaced,
  copied,
  matched,
  selected,
  onRestore,
  onToggleResolved,
  onCopyLink,
}: {
  comment: PrototypeComment;
  arriving: boolean;
  reducedMotion: boolean;
  spaced: boolean;
  copied: boolean;
  matched: boolean;
  selected: boolean;
  onRestore: (comment: PrototypeComment) => void;
  onToggleResolved: (id: string) => void;
  onCopyLink: (state: PrototypeState, commentId: string) => void;
}) {
  const open = useArriveOpen(arriving, reducedMotion);
  const highlight = arriving && !reducedMotion;

  return (
    <li
      data-comment-id={comment.id}
      data-selected={selected ? "true" : "false"}
      data-open={open ? "true" : "false"}
      className={arriving ? `${styles.row} ${styles.live}` : styles.row}
    >
      <div className={styles.clip}>
        <div className={spaced ? styles.itemPad : undefined}>
          <div
            data-highlight={highlight ? "on" : "off"}
            className={`${styles.card} ${comment.resolved ? styles.cardResolved : ""} ${
              matched ? styles.cardMatch : ""
            } ${selected ? styles.cardSelected : ""} ${highlight ? styles.wash : ""}`}
          >
            <button
              type="button"
              className={styles.commentBtn}
              onClick={() => onRestore(comment)}
              aria-current={selected ? "true" : undefined}
            >
              <p className={styles.commentText}>{comment.text}</p>
              <span className={styles.stamp}>
                <span className={styles.pin} aria-hidden="true" />
                {formatStateChip(comment.state)}
              </span>
            </button>
            <div className={styles.actions}>
              {selected ? (
                <span className={styles.here}>In the link</span>
              ) : matched ? (
                <span className={styles.here}>On this frame</span>
              ) : null}
              <button type="button" className={styles.textBtn} onClick={() => onToggleResolved(comment.id)}>
                {comment.resolved ? "Mark unresolved" : "Mark resolved"}
              </button>
              <button type="button" className={styles.textBtn} onClick={() => onCopyLink(comment.state, comment.id)}>
                {copied ? "Copied" : "Copy link"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}
