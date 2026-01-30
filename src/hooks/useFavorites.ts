import { useState, useEffect } from 'react';
import { favoritesUtils } from '../utils/favorites';

export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>([]);

  // 初始化收藏列表
  useEffect(() => {
    setFavorites(favoritesUtils.getFavorites());
  }, []);

  // 监听收藏变化事件
  useEffect(() => {
    const handleFavoritesChange = (event: CustomEvent) => {
      setFavorites(event.detail.functionIds);
    };

    window.addEventListener('favoritesChanged', handleFavoritesChange as EventListener);
    
    return () => {
      window.removeEventListener('favoritesChanged', handleFavoritesChange as EventListener);
    };
  }, []);

  // 切换收藏状态
  const toggleFavorite = (functionId: string): boolean => {
    return favoritesUtils.toggleFavorite(functionId);
  };

  // 检查是否已收藏
  const isFavorited = (functionId: string): boolean => {
    return favorites.includes(functionId);
  };

  // 添加收藏
  const addFavorite = (functionId: string): void => {
    favoritesUtils.addFavorite(functionId);
  };

  // 移除收藏
  const removeFavorite = (functionId: string): void => {
    favoritesUtils.removeFavorite(functionId);
  };

  // 清空所有收藏
  const clearFavorites = (): void => {
    favoritesUtils.clearFavorites();
  };

  return {
    favorites,
    toggleFavorite,
    isFavorited,
    addFavorite,
    removeFavorite,
    clearFavorites
  };
}