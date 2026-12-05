/** How many slip-edges the desk draws. A taller count still fits this slot. */
export const STACK_LINES = 12;

/** Fixed slot, in px. The count can change without moving the lines below. */
export const STACK_HEIGHT = 36;

export function visibleEdges(count: number): number {
  return Math.min(Math.max(count, 0), STACK_LINES);
}

/** 1 when the edge is fully in the stack, 0 when the count has not reached it. */
export function edgeVisibility(shown: number, index: number): number {
  return Math.min(Math.max(shown - index, 0), 1);
}

/**
 * The top edge is full width. Lower edges step in, so the slot reads as a
 * deck rather than a set of equal rules. An edge still arriving is shorter.
 */
export function edgeScaleX(visibility: number, index = 0, shown = 1): number {
  const arrived = 0.62 + visibility * 0.38;
  const depth = shown <= 1 ? 0 : Math.min(index / shown, 1);
  return arrived * (1 - depth * 0.36);
}
