const FAVORITES_KEY = 'excel-function-favorites';

export interface FavoritesStorage {
  functionIds: string[];
  updatedAt: number;
}

export const favoritesUtils = {
  // 获取收藏列表
  getFavorites(): string[] {
    try {
      const stored = localStorage.getItem(FAVORITES_KEY);
      if (stored) {
        const data: FavoritesStorage = JSON.parse(stored);
        return data.functionIds || [];
      }
    } catch (error) {
      console.error('读取收藏数据失败:', error);
    }
    return [];
  },

  // 添加收藏
  addFavorite(functionId: string): void {
    try {
      const favorites = this.getFavorites();
      if (!favorites.includes(functionId)) {
        favorites.push(functionId);
        this.saveFavorites(favorites);
      }
    } catch (error) {
      console.error('添加收藏失败:', error);
    }
  },

  // 移除收藏
  removeFavorite(functionId: string): void {
    try {
      const favorites = this.getFavorites();
      const index = favorites.indexOf(functionId);
      if (index > -1) {
        favorites.splice(index, 1);
        this.saveFavorites(favorites);
      }
    } catch (error) {
      console.error('移除收藏失败:', error);
    }
  },

  // 切换收藏状态
  toggleFavorite(functionId: string): boolean {
    const favorites = this.getFavorites();
    const isFavorited = favorites.includes(functionId);
    
    if (isFavorited) {
      this.removeFavorite(functionId);
      return false;
    } else {
      this.addFavorite(functionId);
      return true;
    }
  },

  // 检查是否已收藏
  isFavorited(functionId: string): boolean {
    return this.getFavorites().includes(functionId);
  },

  // 保存收藏列表
  saveFavorites(functionIds: string[]): void {
    try {
      const data: FavoritesStorage = {
        functionIds,
        updatedAt: Date.now()
      };
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(data));
      
      // 触发自定义事件，用于实时更新
      window.dispatchEvent(new CustomEvent('favoritesChanged', {
        detail: { functionIds, updatedAt: data.updatedAt }
      }));
    } catch (error) {
      console.error('保存收藏数据失败:', error);
    }
  },

  // 清空所有收藏
  clearFavorites(): void {
    try {
      localStorage.removeItem(FAVORITES_KEY);
      window.dispatchEvent(new CustomEvent('favoritesChanged', {
        detail: { functionIds: [], updatedAt: Date.now() }
      }));
    } catch (error) {
      console.error('清空收藏失败:', error);
    }
  }
};