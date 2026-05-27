import { useCallback, useMemo } from 'react';
import { ExcelFunction } from '../types';
import { useLocalStorage } from './useLocalStorage';

const MAX_RECENT = 10;

export function useRecentAndFavorites(allFunctions: ExcelFunction[]) {
  const [recentIds, setRecentIds] = useLocalStorage<string[]>('excel-helper-recent', []);
  const [favoriteIds, setFavoriteIds] = useLocalStorage<string[]>('excel-helper-favorites', []);

  // O(1) lookup Set rebuilt whenever favoriteIds changes
  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const addRecent = useCallback((id: string) => {
    setRecentIds(prev => [id, ...prev.filter(x => x !== id)].slice(0, MAX_RECENT));
  }, [setRecentIds]);

  const toggleFavorite = useCallback((id: string) => {
    setFavoriteIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  }, [setFavoriteIds]);

  // O(1) check via memoised Set instead of Array.includes every call
  const isFavorite = useCallback(
    (id: string) => favoriteSet.has(id),
    [favoriteSet]
  );

  // Preserve localStorage order (most-recent first), not the data array order
  const recentFunctions = recentIds
    .map(id => allFunctions.find(f => f.id === id))
    .filter((f): f is ExcelFunction => f !== undefined);

  const favoriteFunctions = allFunctions.filter(f => favoriteSet.has(f.id));

  return {
    recentFunctions,
    favoriteFunctions,
    isFavorite,
    addRecent,
    toggleFavorite,
  };
}
