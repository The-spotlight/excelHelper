import { describe, it, expect, vi, beforeEach } from 'vitest';
import { safeGetLS, safeSetLS, loadArray, loadSet, toggleFavorite, addToRecent } from './storage';

// ─── Pure logic tests (no DOM needed) ───

describe('toggleFavorite', () => {
  it('adds a function ID to an empty set', () => {
    const result = toggleFavorite(new Set(), 'sum');
    expect(result.has('sum')).toBe(true);
    expect(result.size).toBe(1);
  });

  it('removes a function ID that already exists', () => {
    const result = toggleFavorite(new Set(['sum', 'if']), 'sum');
    expect(result.has('sum')).toBe(false);
    expect(result.has('if')).toBe(true);
    expect(result.size).toBe(1);
  });

  it('toggles the same ID twice returns to original', () => {
    const step1 = toggleFavorite(new Set(), 'vlookup');
    const step2 = toggleFavorite(step1, 'vlookup');
    expect(step2.has('vlookup')).toBe(false);
    expect(step2.size).toBe(0);
  });

  it('does not mutate the original set', () => {
    const original = new Set(['sum']);
    const result = toggleFavorite(original, 'if');
    expect(original.has('if')).toBe(false);
    expect(result.has('if')).toBe(true);
  });
});

describe('addToRecent', () => {
  it('adds a new ID to the front of an empty list', () => {
    const result = addToRecent([], 'sum');
    expect(result).toEqual(['sum']);
  });

  it('adds a new ID to the front of an existing list', () => {
    const result = addToRecent(['sum'], 'if');
    expect(result).toEqual(['if', 'sum']);
  });

  it('deduplicates: moves an existing ID to the front', () => {
    const result = addToRecent(['sum', 'if', 'vlookup'], 'if');
    expect(result).toEqual(['if', 'sum', 'vlookup']);
  });

  it('deduplicates: moving the first item keeps it in place', () => {
    const result = addToRecent(['sum', 'if'], 'sum');
    expect(result).toEqual(['sum', 'if']);
  });

  it('caps the list at 10 items, dropping from the end', () => {
    const initial = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];
    const result = addToRecent(initial, 'new');
    expect(result).toEqual(['new', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']);
    expect(result.length).toBe(10);
  });

  it('does not exceed 10 when dedup moves item to front', () => {
    const initial = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];
    const result = addToRecent(initial, 'j');
    expect(result).toEqual(['j', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']);
    expect(result.length).toBe(10);
  });

  it('does not mutate the original array', () => {
    const original = ['sum', 'if'];
    const result = addToRecent(original, 'vlookup');
    expect(original).toEqual(['sum', 'if']);
    expect(result).toEqual(['vlookup', 'sum', 'if']);
  });

  it('list shorter than 10 stays the same length after dedup', () => {
    const result = addToRecent(['a', 'b', 'c'], 'b');
    expect(result).toEqual(['b', 'a', 'c']);
    expect(result.length).toBe(3);
  });
});

// ─── localStorage helper tests (mocked) ───

describe('localStorage helpers', () => {
  let store: Record<string, string>;

  beforeEach(() => {
    store = {};
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => key in store ? store[key] : null,
      setItem: (key: string, value: string) => { store[key] = value; },
      removeItem: (key: string) => { delete store[key]; },
      clear: () => { for (const k of Object.keys(store)) delete store[k]; },
      get length() { return Object.keys(store).length; },
      key: (_index: number) => null,
    });
  });

  describe('safeGetLS / safeSetLS', () => {
    it('reads what was written', () => {
      safeSetLS('key', 'value');
      expect(safeGetLS('key')).toBe('value');
    });

    it('returns null for missing keys', () => {
      expect(safeGetLS('missing')).toBeNull();
    });

    it('does not throw when localStorage.getItem throws', () => {
      vi.stubGlobal('localStorage', {
        getItem: () => { throw new Error('denied'); },
        setItem: () => {},
        removeItem: () => {},
        clear: () => {},
        get length() { return 0; },
        key: () => null,
      });
      expect(safeGetLS('key')).toBeNull();
    });

    it('does not throw when localStorage.setItem throws (quota exceeded)', () => {
      vi.stubGlobal('localStorage', {
        getItem: () => null,
        setItem: () => { throw new DOMException('quota', 'QuotaExceededError'); },
        removeItem: () => {},
        clear: () => {},
        get length() { return 0; },
        key: () => null,
      });
      expect(() => safeSetLS('key', 'value')).not.toThrow();
    });
  });

  describe('loadArray', () => {
    it('loads a valid JSON array', () => {
      store['arr'] = JSON.stringify(['a', 'b']);
      expect(loadArray('arr')).toEqual(['a', 'b']);
    });

    it('returns empty array for missing key', () => {
      expect(loadArray('missing')).toEqual([]);
    });

    it('returns empty array for invalid JSON', () => {
      store['arr'] = 'not-json';
      expect(loadArray('arr')).toEqual([]);
    });

    it('returns empty array for non-array JSON', () => {
      store['arr'] = JSON.stringify({ key: 'val' });
      expect(loadArray('arr')).toEqual([]);
    });
  });

  describe('loadSet', () => {
    it('loads a valid JSON array as a Set', () => {
      store['set'] = JSON.stringify(['x', 'y']);
      const result = loadSet('set');
      expect(result).toBeInstanceOf(Set);
      expect(result.has('x')).toBe(true);
      expect(result.has('y')).toBe(true);
      expect(result.size).toBe(2);
    });

    it('returns empty Set for missing key', () => {
      expect(loadSet('missing').size).toBe(0);
    });

    it('returns empty Set for invalid JSON', () => {
      store['set'] = 'not-json';
      expect(loadSet('set').size).toBe(0);
    });
  });
});
