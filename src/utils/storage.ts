/**
 * Safe localStorage wrappers — never throw, always degrade to memory-only.
 */

export function safeGetItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeSetItem(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // localStorage unavailable or quota exceeded — silently degrade
  }
}

/**
 * Parse a JSON array from localStorage; returns fallback on any failure.
 */
export function getJsonArray(key: string): string[] {
  const raw = safeGetItem(key);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Parse a JSON string array from localStorage as a Set; returns empty Set on failure.
 */
export function getJsonStringSet(key: string): Set<string> {
  const arr = getJsonArray(key);
  return new Set(arr);
}
