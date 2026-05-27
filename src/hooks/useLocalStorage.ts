import { useState, useCallback } from 'react';

/**
 * Safe localStorage hook with in-memory fallback.
 * When localStorage is unavailable or full, silently degrades to component-scoped memory.
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return initialValue;
      const item = window.localStorage.getItem(key);
      return item !== null ? JSON.parse(item) as T : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback((value: T | ((val: T) => T)) => {
    setStoredValue(prev => {
      const valueToStore = value instanceof Function ? value(prev) : value;
      try {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      } catch {
        // localStorage unavailable or quota exceeded — stay in memory only
      }
      return valueToStore;
    });
  }, [key]);

  return [storedValue, setValue] as const;
}
