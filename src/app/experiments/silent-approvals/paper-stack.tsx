"use client";

import { useTweenedValue } from "@/hooks/useTweenedValue";
import styles from "./silent-approvals.module.css";
import { STACK_HEIGHT, STACK_LINES, edgeScaleX, edgeVisibility, visibleEdges } from "./stack";

/**
 * Slips seen from the side. Thickness eases with requestAnimationFrame
 * (the lab's useTweenedValue). The card stack at
 * https://ui.aceternity.com/components/card-stack is the reference for a
 * physical pile of waiting items; that component needs Motion, so this
 * drawing does not copy it.
 */
export function PaperStack({ count, name }: { count: number; name: string }) {
  const shown = useTweenedValue(visibleEdges(count));
  const pitch = STACK_HEIGHT / STACK_LINES;

  return (
    <div
      className={styles.stack}
      data-stack={name}
      data-edges={Math.round(shown)}
      aria-hidden="true"
    >
      {Array.from({ length: STACK_LINES }, (_, index) => {
        const visibility = edgeVisibility(shown, index);
        return (
          <span
            key={index}
            className={styles.edge}
            style={{
              top: index * pitch,
              opacity: visibility,
              transform: `scaleX(${edgeScaleX(visibility, index, shown)})`,
            }}
          />
        );
      })}
    </div>
  );
}
