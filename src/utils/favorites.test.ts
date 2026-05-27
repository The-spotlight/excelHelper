import { describe, it, expect } from 'vitest';
import { addToRecent, toggleFavorite, RECENT_MAX } from './favorites';

describe('addToRecent', () => {
  it('adds a new id to the front of an empty list', () => {
    expect(addToRecent([], 'a')).toEqual(['a']);
  });

  it('adds a new id to the front of an existing list', () => {
    expect(addToRecent(['b', 'c'], 'a')).toEqual(['a', 'b', 'c']);
  });

  it('deduplicates — moves existing id to front', () => {
    expect(addToRecent(['a', 'b', 'c'], 'b')).toEqual(['b', 'a', 'c']);
  });

  it('caps at RECENT_MAX (10)', () => {
    const ids = Array.from({ length: 12 }, (_, i) => `id${i}`);
    const result = addToRecent(ids, 'new');
    expect(result).toHaveLength(RECENT_MAX);
    expect(result[0]).toBe('new');
    // oldest entries dropped
    expect(result).not.toContain('id10');
    expect(result).not.toContain('id11');
  });

  it('dedup + cap: re-adding last item still caps at 10', () => {
    const ids = Array.from({ length: 10 }, (_, i) => `id${i}`);
    // id9 is at the end, re-add it to front
    const result = addToRecent(ids, 'id9');
    expect(result).toHaveLength(10);
    expect(result[0]).toBe('id9');
    // id8 should now be the last (id9 moved from end to front, no new entry)
    expect(result[9]).toBe('id8');
  });

  it('repeatedly adding the same id keeps list length 1', () => {
    let list: string[] = [];
    list = addToRecent(list, 'a');
    list = addToRecent(list, 'a');
    list = addToRecent(list, 'a');
    expect(list).toEqual(['a']);
  });

  it('does not mutate input array', () => {
    const input = ['a', 'b'];
    addToRecent(input, 'c');
    expect(input).toEqual(['a', 'b']);
  });

  it('handles rapid sequential additions correctly (simulates race fix)', () => {
    // Simulates the bug: rapid clicks should each build on the previous result
    let list: string[] = [];
    list = addToRecent(list, 'click1');
    list = addToRecent(list, 'click2');
    list = addToRecent(list, 'click3');
    expect(list).toEqual(['click3', 'click2', 'click1']);
  });

  it('simulates 15 distinct clicks — only last 10 survive', () => {
    let list: string[] = [];
    for (let i = 1; i <= 15; i++) {
      list = addToRecent(list, `f${i}`);
    }
    expect(list).toHaveLength(10);
    expect(list[0]).toBe('f15');
    expect(list[9]).toBe('f6');
    expect(list).not.toContain('f1');
    expect(list).not.toContain('f5');
  });
});

describe('toggleFavorite', () => {
  it('adds an id to an empty set', () => {
    const result = toggleFavorite(new Set(), 'a');
    expect(result.has('a')).toBe(true);
    expect(result.size).toBe(1);
  });

  it('removes an id that is already in the set', () => {
    const result = toggleFavorite(new Set(['a', 'b']), 'a');
    expect(result.has('a')).toBe(false);
    expect(result.has('b')).toBe(true);
    expect(result.size).toBe(1);
  });

  it('toggles back and forth', () => {
    let s = new Set<string>();
    s = toggleFavorite(s, 'x');
    expect(s.has('x')).toBe(true);
    s = toggleFavorite(s, 'x');
    expect(s.has('x')).toBe(false);
    expect(s.size).toBe(0);
  });

  it('does not mutate input set', () => {
    const input = new Set(['a']);
    toggleFavorite(input, 'b');
    expect(input.has('b')).toBe(false);
    expect(input.size).toBe(1);
  });

  it('handles multiple independent favorites', () => {
    let s = new Set<string>();
    s = toggleFavorite(s, 'a');
    s = toggleFavorite(s, 'b');
    s = toggleFavorite(s, 'c');
    expect(s.size).toBe(3);
    expect(s.has('a')).toBe(true);
    expect(s.has('b')).toBe(true);
    expect(s.has('c')).toBe(true);
  });
});
