import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { useFavorites } from '../hooks/useFavorites';

describe('useFavorites', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should initialize with empty favorites', () => {
    const { result } = renderHook(() => useFavorites());
    expect(result.current.favorites).toEqual([]);
  });

  it('should add a function to favorites', () => {
    const { result } = renderHook(() => useFavorites());
    
    act(() => {
      result.current.toggleFavorite('sum');
    });
    
    expect(result.current.favorites).toContain('sum');
    expect(result.current.isFavorite('sum')).toBe(true);
  });

  it('should remove a function from favorites', () => {
    const { result } = renderHook(() => useFavorites());
    
    act(() => {
      result.current.toggleFavorite('sum');
    });
    expect(result.current.favorites).toContain('sum');
    
    act(() => {
      result.current.toggleFavorite('sum');
    });
    expect(result.current.favorites).not.toContain('sum');
    expect(result.current.isFavorite('sum')).toBe(false);
  });

  it('should persist favorites to localStorage', () => {
    const { result } = renderHook(() => useFavorites());
    
    act(() => {
      result.current.toggleFavorite('sum');
      result.current.toggleFavorite('average');
    });
    
    const stored = localStorage.getItem('excel-helper-favorites');
    expect(stored).toBe(JSON.stringify(['sum', 'average']));
  });

  it('should load favorites from localStorage on init', () => {
    localStorage.setItem('excel-helper-favorites', JSON.stringify(['vlookup', 'if']));
    
    const { result } = renderHook(() => useFavorites());
    
    expect(result.current.favorites).toEqual(['vlookup', 'if']);
    expect(result.current.isFavorite('vlookup')).toBe(true);
    expect(result.current.isFavorite('sum')).toBe(false);
  });

  it('should handle multiple favorites', () => {
    const { result } = renderHook(() => useFavorites());
    
    act(() => {
      result.current.toggleFavorite('sum');
      result.current.toggleFavorite('average');
      result.current.toggleFavorite('if');
    });
    
    expect(result.current.favorites).toHaveLength(3);
    expect(result.current.isFavorite('sum')).toBe(true);
    expect(result.current.isFavorite('average')).toBe(true);
    expect(result.current.isFavorite('if')).toBe(true);
  });

  it('should handle invalid localStorage data gracefully', () => {
    localStorage.setItem('excel-helper-favorites', 'invalid-json');
    
    const { result } = renderHook(() => useFavorites());
    
    expect(result.current.favorites).toEqual([]);
  });
});
