import { useState, useEffect } from 'react';

const FAVORITES_KEY = 'excel-helper-favorites';

export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (functionId: string) => {
    setFavorites(prev => 
      prev.includes(functionId)
        ? prev.filter(id => id !== functionId)
        : [...prev, functionId]
    );
  };

  const isFavorite = (functionId: string) => {
    return favorites.includes(functionId);
  };

  return { favorites, toggleFavorite, isFavorite };
}
