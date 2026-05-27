import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns initialValue when localStorage is empty', () => {
    const { result } = renderHook(() => useLocalStorage('key', ['a']));
    expect(result.current[0]).toEqual(['a']);
  });

  it('reads existing value from localStorage', () => {
    localStorage.setItem('key', JSON.stringify(['x', 'y']));
    const { result } = renderHook(() => useLocalStorage('key', []));
    expect(result.current[0]).toEqual(['x', 'y']);
  });

  it('writes to localStorage on set', () => {
    const { result } = renderHook(() => useLocalStorage<string[]>('key', []));
    act(() => {
      result.current[1](['a']);
    });
    expect(result.current[0]).toEqual(['a']);
    expect(JSON.parse(localStorage.getItem('key')!)).toEqual(['a']);
  });

  it('accepts a function updater', () => {
    const { result } = renderHook(() => useLocalStorage<string[]>('key', ['a']));
    act(() => {
      result.current[1](prev => [...prev, 'b']);
    });
    expect(result.current[0]).toEqual(['a', 'b']);
  });

  it('degrades to memory-only when localStorage.setItem throws', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('quota exceeded', 'QuotaExceededError');
    });

    const { result } = renderHook(() => useLocalStorage<string[]>('key', []));
    act(() => {
      result.current[1](['a']);
    });
    // State still updates in memory
    expect(result.current[0]).toEqual(['a']);

    spy.mockRestore();
  });

  it('degrades to initialValue when localStorage.getItem returns bad JSON', () => {
    localStorage.setItem('key', '{bad json');
    const { result } = renderHook(() => useLocalStorage('key', 'fallback'));
    expect(result.current[0]).toBe('fallback');
  });

  it('degrades when localStorage is inaccessible', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('access denied');
    });
    // canUseLocalStorage probe will fail, so initialValue is used
    const { result } = renderHook(() => useLocalStorage('key', [1, 2]));
    expect(result.current[0]).toEqual([1, 2]);
    spy.mockRestore();
  });
});
