import { ExcelFunction } from '../types';
import { useFavorites } from '../hooks/useFavorites';
import { X, Heart } from 'lucide-react';
import './FavoritesPanel.css';

interface FavoritesPanelProps {
  allFunctions: ExcelFunction[];
  onSelectFunction: (func: ExcelFunction) => void;
  onClose: () => void;
}

export default function FavoritesPanel({ allFunctions, onSelectFunction, onClose }: FavoritesPanelProps) {
  const { favorites, toggleFavorite } = useFavorites();
  
  const favoriteFunctions = allFunctions.filter(func => favorites.includes(func.id));

  const handleUnfavorite = (e: React.MouseEvent, functionId: string) => {
    e.stopPropagation();
    toggleFavorite(functionId);
  };

  return (
    <div className="favorites-panel">
      <div className="favorites-header">
        <h2>⭐ 我的收藏</h2>
        <button className="close-btn" onClick={onClose}>
          <X size={20} />
        </button>
      </div>
      
      <div className="favorites-content">
        {favoriteFunctions.length === 0 ? (
          <div className="empty-state">
            <Heart size={48} className="empty-icon" />
            <p>还没有收藏任何函数</p>
            <p className="empty-hint">点击函数卡片上的 ♥ 按钮来收藏函数</p>
          </div>
        ) : (
          <div className="favorites-list">
            {favoriteFunctions.map(func => (
              <div
                key={func.id}
                className="favorite-item"
                onClick={() => {
                  onSelectFunction(func);
                  onClose();
                }}
              >
                <div className="favorite-item-header">
                  <h3 className="function-name">{func.name}</h3>
                  <button
                    className="unfavorite-btn"
                    onClick={(e) => handleUnfavorite(e, func.id)}
                    title="取消收藏"
                  >
                    <Heart size={16} fill="currentColor" />
                  </button>
                </div>
                <p className="function-description">{func.description}</p>
                <div className="function-meta">
                  <span className="function-category">{func.category}</span>
                  <span className="function-examples-count">
                    {func.examples.length} 个示例
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}