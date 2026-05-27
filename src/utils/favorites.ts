export const RECENT_KEY = 'excel-recent';
export const FAVORITES_KEY = 'excel-favorites';
export const RECENT_MAX = 10;

/**
 * Pure function: add id to front of list, dedup, cap at RECENT_MAX.
 * Returns a new array — never mutates the input.
 */
export function addToRecent(prev: string[], id: string): string[] {
  const filtered = prev.filter(x => x !== id);
  return [id, ...filtered].slice(0, RECENT_MAX);
}

/**
 * Pure function: toggle an id in a favorites set.
 * Returns a new Set — never mutates the input.
 */
export function toggleFavorite(prev: Set<string>, id: string): Set<string> {
  const next = new Set(prev);
  if (next.has(id)) {
    next.delete(id);
  } else {
    next.add(id);
  }
  return next;
}
