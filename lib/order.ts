/**
 * Reordering of a short list. Pure function.
 */

/**
 * Move one id inside a list.
 * @param ids ids in their current order
 * @param id id to move
 * @param move "first" to put it at the start, "up" or "down" to swap with a neighbour
 * @returns new order; the same order when the id is unknown or cannot move
 */
export function moveItem(ids: number[], id: number, move: 'first' | 'up' | 'down'): number[] {
  const from = ids.indexOf(id);
  if (from < 0) return [...ids];
  const to = move === 'first' ? 0 : move === 'up' ? Math.max(from - 1, 0) : Math.min(from + 1, ids.length - 1);
  const next = [...ids];
  next.splice(from, 1);
  next.splice(to, 0, id);
  return next;
}
