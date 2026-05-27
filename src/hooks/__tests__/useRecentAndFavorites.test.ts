import { describe, it, expect, afterEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import type { ExcelFunction } from '../../types';
import { useRecentAndFavorites } from '../useRecentAndFavorites';

// ── Mock data ──

function makeFn(id: string, category = '分类A'): ExcelFunction {
  return {
    id,
    name: id.toUpperCase(),
    category,
    description: `${id} 函数`,
    syntax: `${id.toUpperCase()}()`,
    parameters: [],
    examples: [],
  };
}

// 12 distinct IDs so we can test the 10-item cap
const FUNC_IDS = [
  'sum', 'average', 'if', 'vlookup', 'count',
  'max', 'min', 'countif', 'sumif', 'concatenate',
  'extra1', 'extra2',
];
const allFunctions = FUNC_IDS.map(id => makeFn(id));

// Global beforeEach in setup.ts clears localStorage before every test.

// ── Tests ──

describe('useRecentAndFavorites', () => {

  it('starts with empty recent and favorite lists', () => {
    const { result } = renderHook(() => useRecentAndFavorites(allFunctions));
    expect(result.current.recentFunctions).toEqual([]);
    expect(result.current.favoriteFunctions).toEqual([]);
    expect(result.current.isFavorite('sum')).toBe(false);
  });

  // ── Toggle favourite ──

  describe('toggleFavorite', () => {
    it('adds a function to favourites', () => {
      const { result } = renderHook(() => useRecentAndFavorites(allFunctions));
      act(() => result.current.toggleFavorite('sum'));
      expect(result.current.isFavorite('sum')).toBe(true);
      expect(result.current.favoriteFunctions.map(f => f.id)).toEqual(['sum']);
    });

    it('removes a function from favourites on second toggle', () => {
      const { result } = renderHook(() => useRecentAndFavorites(allFunctions));
      act(() => result.current.toggleFavorite('sum'));
      act(() => result.current.toggleFavorite('sum'));
      expect(result.current.isFavorite('sum')).toBe(false);
      expect(result.current.favoriteFunctions).toEqual([]);
    });

    it('updates localStorage on every toggle', () => {
      const { result } = renderHook(() => useRecentAndFavorites(allFunctions));
      act(() => result.current.toggleFavorite('sum'));
      expect(JSON.parse(localStorage.getItem('excel-helper-favorites')!)).toEqual(['sum']);

      act(() => result.current.toggleFavorite('if'));
      expect(JSON.parse(localStorage.getItem('excel-helper-favorites')!)).toEqual(['sum', 'if']);

      act(() => result.current.toggleFavorite('sum'));
      expect(JSON.parse(localStorage.getItem('excel-helper-favorites')!)).toEqual(['if']);
    });
  });

  // ── isFavorite ──

  describe('isFavorite', () => {
    it('returns false for unknown IDs', () => {
      const { result } = renderHook(() => useRecentAndFavorites(allFunctions));
      act(() => result.current.toggleFavorite('sum'));
      expect(result.current.isFavorite('vlookup')).toBe(false);
      expect(result.current.isFavorite('nonexistent')).toBe(false);
    });

    it('uses O(1) Set lookup instead of Array.includes', () => {
      const { result } = renderHook(() => useRecentAndFavorites(allFunctions));
      act(() => result.current.toggleFavorite('sum'));

      const includesSpy = vi.spyOn(Array.prototype, 'includes');

      result.current.isFavorite('sum');
      result.current.isFavorite('vlookup');
      result.current.isFavorite('countif');

      // isFavorite never traverses the stored array
      expect(includesSpy).not.toHaveBeenCalled();
      // Results are still correct
      expect(result.current.isFavorite('sum')).toBe(true);
      expect(result.current.isFavorite('vlookup')).toBe(false);

      includesSpy.mockRestore();
    });

    it('stays correct after add and remove sequence', () => {
      const { result } = renderHook(() => useRecentAndFavorites(allFunctions));
      act(() => result.current.toggleFavorite('sum'));
      act(() => result.current.toggleFavorite('if'));
      act(() => result.current.toggleFavorite('sum'));

      expect(result.current.isFavorite('sum')).toBe(false);
      expect(result.current.isFavorite('if')).toBe(true);
      expect(result.current.favoriteFunctions.map(f => f.id)).toEqual(['if']);
    });
  });

  // ── addRecent — dedup ──

  describe('addRecent — dedup and MRU ordering', () => {
    it('adds a function to the front of recents', () => {
      const { result } = renderHook(() => useRecentAndFavorites(allFunctions));
      act(() => result.current.addRecent('sum'));
      expect(result.current.recentFunctions.map(f => f.id)).toEqual(['sum']);
    });

    it('moves an existing entry to the front instead of duplicating', () => {
      const { result } = renderHook(() => useRecentAndFavorites(allFunctions));
      act(() => result.current.addRecent('sum'));
      act(() => result.current.addRecent('if'));
      act(() => result.current.addRecent('sum'));
      expect(result.current.recentFunctions.map(f => f.id)).toEqual(['sum', 'if']);
    });

    it('preserves strict MRU order after multiple accesses', () => {
      const { result } = renderHook(() => useRecentAndFavorites(allFunctions));
      act(() => result.current.addRecent('sum'));
      act(() => result.current.addRecent('if'));
      act(() => result.current.addRecent('max'));
      // Current order: max, if, sum
      act(() => result.current.addRecent('sum'));
      expect(result.current.recentFunctions.map(f => f.id)).toEqual(['sum', 'max', 'if']);
    });
  });

  // ── MAX_RECENT cap ──

  describe('addRecent — cap at 10', () => {
    it('drops the 11th most-recent entry', () => {
      const { result } = renderHook(() => useRecentAndFavorites(allFunctions));

      // Visit all 12 functions in order — only the last 10 should remain
      FUNC_IDS.forEach(id => act(() => result.current.addRecent(id)));

      const recent = result.current.recentFunctions;
      expect(recent).toHaveLength(10);
      // Most recent first: extra2 was visited last
      expect(recent[0].id).toBe('extra2');
      expect(recent[1].id).toBe('extra1');
      // The first two visited (sum, average) dropped off
      expect(recent.map(f => f.id)).not.toContain('sum');
      expect(recent.map(f => f.id)).not.toContain('average');
    });

    it('persists the capped list to localStorage', () => {
      const { result } = renderHook(() => useRecentAndFavorites(allFunctions));

      FUNC_IDS.forEach(id => act(() => result.current.addRecent(id)));

      const stored = JSON.parse(localStorage.getItem('excel-helper-recent')!);
      expect(stored).toHaveLength(10);
      expect(stored[0]).toBe('extra2');
      expect(stored).not.toContain('sum');
      expect(stored).not.toContain('average');
    });
  });

  // ── localStorage fallback ──

  describe('localStorage unavailable', () => {
    const realStorage = window.localStorage;

    afterEach(() => {
      Object.defineProperty(window, 'localStorage', {
        value: realStorage,
        writable: true,
        configurable: true,
      });
    });

    it('keeps working via in-memory state without throwing', () => {
      const throwingStorage = {
        getItem: () => { throw new Error('Blocked'); },
        setItem: () => { throw new Error('Blocked'); },
        removeItem: () => { throw new Error('Blocked'); },
        clear: () => { throw new Error('Blocked'); },
        length: 0,
        key: () => null,
      } as Storage;
      Object.defineProperty(window, 'localStorage', {
        value: throwingStorage,
        writable: true,
        configurable: true,
      });

      expect(() => {
        const { result } = renderHook(() => useRecentAndFavorites(allFunctions));
        expect(result.current.recentFunctions).toEqual([]);

        act(() => result.current.toggleFavorite('sum'));
        expect(result.current.isFavorite('sum')).toBe(true);

        act(() => result.current.addRecent('sum'));
        expect(result.current.recentFunctions.map(f => f.id)).toEqual(['sum']);
      }).not.toThrow();
    });

    it('does not persist after a simulated page reload', () => {
      const throwingStorage = {
        getItem: () => { throw new Error('Blocked'); },
        setItem: () => { throw new Error('Blocked'); },
        removeItem: () => { throw new Error('Blocked'); },
        clear: () => { throw new Error('Blocked'); },
        length: 0,
        key: () => null,
      } as Storage;
      Object.defineProperty(window, 'localStorage', {
        value: throwingStorage,
        writable: true,
        configurable: true,
      });

      const { result: r1 } = renderHook(() => useRecentAndFavorites(allFunctions));
      act(() => r1.current.toggleFavorite('sum'));
      expect(r1.current.isFavorite('sum')).toBe(true);

      const { result: r2 } = renderHook(() => useRecentAndFavorites(allFunctions));
      expect(r2.current.isFavorite('sum')).toBe(false);
      expect(r2.current.favoriteFunctions).toEqual([]);
    });
  });

  // ── Persistence ──

  describe('persistence', () => {
    it('restores favourites and recents from localStorage on remount', () => {
      localStorage.setItem('excel-helper-recent', JSON.stringify(['if', 'sum']));
      localStorage.setItem('excel-helper-favorites', JSON.stringify(['max', 'min']));

      const { result } = renderHook(() => useRecentAndFavorites(allFunctions));

      expect(result.current.recentFunctions.map(f => f.id)).toEqual(['if', 'sum']);
      expect(result.current.favoriteFunctions.map(f => f.id)).toContain('max');
      expect(result.current.favoriteFunctions.map(f => f.id)).toContain('min');
      expect(result.current.isFavorite('max')).toBe(true);
    });
  });
});
