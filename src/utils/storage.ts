/** Safe localStorage helpers — gracefully degrade to memory-only mode */

export const LS_PREFIX = 'excel-helper-';
export const LS_KEYS = {
  favorites: `${LS_PREFIX}favorites`,
  recent: `${LS_PREFIX}recent`,
  tags: `${LS_PREFIX}tags`,
  viewed: `${LS_PREFIX}viewed-functions`,
};

export function safeGetLS(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeSetLS(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // localStorage unavailable or full — degrade to memory-only
  }
}

export function loadArray(key: string): string[] {
  const raw = safeGetLS(key);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function loadSet(key: string): Set<string> {
  const raw = safeGetLS(key);
  if (!raw) return new Set();
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed) : new Set();
  } catch {
    return new Set();
  }
}

/** Migrate data from old key format to new excel-helper- prefixed keys */
export function migrateOldData(): void {
  const oldFav = safeGetLS('excel-favorites');
  if (oldFav !== null && safeGetLS(LS_KEYS.favorites) === null) {
    safeSetLS(LS_KEYS.favorites, oldFav);
    try { localStorage.removeItem('excel-favorites'); } catch { /* ignore */ }
  }
  const oldRecent = safeGetLS('excel-recent');
  if (oldRecent !== null && safeGetLS(LS_KEYS.recent) === null) {
    safeSetLS(LS_KEYS.recent, oldRecent);
    try { localStorage.removeItem('excel-recent'); } catch { /* ignore */ }
  }
}

/** Pure logic: toggle a function ID in the favorites Set */
export function toggleFavorite(favorites: Set<string>, id: string): Set<string> {
  const next = new Set(favorites);
  if (next.has(id)) {
    next.delete(id);
  } else {
    next.add(id);
  }
  return next;
}

/** Pure logic: add a function ID to recent list (dedup, move-to-front, cap at 10) */
export function addToRecent(recent: string[], id: string): string[] {
  const next = recent.filter(i => i !== id);
  next.unshift(id);
  if (next.length > 10) next.length = 10;
  return next;
}

/** Pure logic: add a tag to a function */
export function addTag(tags: Record<string, string[]>, funcId: string, tag: string): Record<string, string[]> {
  const funcTags = [...(tags[funcId] || [])];
  if (!funcTags.includes(tag)) {
    funcTags.push(tag);
  }
  return { ...tags, [funcId]: funcTags };
}

/** Pure logic: remove a tag from a function */
export function removeTag(tags: Record<string, string[]>, funcId: string, tag: string): Record<string, string[]> {
  const funcTags = (tags[funcId] || []).filter(t => t !== tag);
  return { ...tags, [funcId]: funcTags };
}

/** Pure logic: add a function ID to the viewed set */
export function markAsViewed(viewed: Set<string>, id: string): Set<string> {
  const next = new Set(viewed);
  next.add(id);
  return next;
}
