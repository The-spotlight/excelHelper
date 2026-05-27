import { describe, it, expect, beforeEach } from 'vitest';
import { safeGetItem, safeSetItem, getJsonArray, getJsonStringSet } from './storage';

describe('storage utils', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('safeGetItem', () => {
    it('returns null for missing key', () => {
      expect(safeGetItem('nonexistent')).toBeNull();
    });

    it('returns stored value', () => {
      localStorage.setItem('k', 'v');
      expect(safeGetItem('k')).toBe('v');
    });
  });

  describe('safeSetItem', () => {
    it('writes and reads back', () => {
      safeSetItem('foo', 'bar');
      expect(localStorage.getItem('foo')).toBe('bar');
    });

    it('does not throw when localStorage is broken', () => {
      const origSetItem = localStorage.setItem;
      Object.defineProperty(localStorage, 'setItem', {
        value: () => { throw new Error('quota exceeded'); },
        configurable: true,
      });
      expect(() => safeSetItem('x', 'y')).not.toThrow();
      Object.defineProperty(localStorage, 'setItem', {
        value: origSetItem,
        configurable: true,
      });
    });
  });

  describe('getJsonArray', () => {
    it('returns [] when key missing', () => {
      expect(getJsonArray('missing')).toEqual([]);
    });

    it('returns [] when value is not valid JSON', () => {
      localStorage.setItem('bad', '{not json');
      expect(getJsonArray('bad')).toEqual([]);
    });

    it('returns [] when value is not an array', () => {
      localStorage.setItem('obj', '"just a string"');
      expect(getJsonArray('obj')).toEqual([]);
    });

    it('returns parsed array', () => {
      localStorage.setItem('arr', '["a","b","c"]');
      expect(getJsonArray('arr')).toEqual(['a', 'b', 'c']);
    });
  });

  describe('getJsonStringSet', () => {
    it('returns empty Set when key missing', () => {
      expect(getJsonStringSet('missing').size).toBe(0);
    });

    it('returns Set from stored array', () => {
      localStorage.setItem('ids', '["x","y"]');
      const s = getJsonStringSet('ids');
      expect(s.has('x')).toBe(true);
      expect(s.has('y')).toBe(true);
      expect(s.size).toBe(2);
    });
  });
});
