/** Safe localStorage helpers — gracefully degrade to memory-only mode */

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

/* ─── Tags (excel-helper-tags) ─── */

export function loadTags(): Record<string, string[]> {
  const raw = safeGetLS('excel-helper-tags');
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function saveTags(tags: Record<string, string[]>): void {
  safeSetLS('excel-helper-tags', JSON.stringify(tags));
}

/* ─── Viewed functions (excel-helper-viewed) ─── */

export function loadViewed(): Set<string> {
  return loadSet('excel-helper-viewed');
}

export function saveViewed(viewed: Set<string>): void {
  safeSetLS('excel-helper-viewed', JSON.stringify([...viewed]));
}

export function addViewed(viewed: Set<string>, id: string): Set<string> {
  if (viewed.has(id)) return viewed;
  const next = new Set(viewed);
  next.add(id);
  return next;
}
