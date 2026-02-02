import { ExcelFunction } from '../types';
import { useFavorites } from '../hooks/useFavorites';
import { Heart } from 'lucide-react';
import './FavoritePanel.css';

interface FavoritePanelProps {
  functions: ExcelFunction[];
  onClose: () => void;
  onSelectFunction: (func: ExcelFunction) => void;
}

export default function FavoritePanel({ 
  functions, 
  onClose, 
  onSelectFunction 
}: FavoritePanelProps) {
  const { toggleFavorite } = useFavorites();

  return (
    <div className="favorite-panel-overlay" onClick={onClose}>
      <div className="favorite-panel" onClick={(e) => e.stopPropagation()}>
        <div className="favorite-panel-header">
          <h2>收藏的函数</h2>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="favorite-panel-content">
          {functions.length === 0 ? (
            <div className="empty-favorites">
              <p>还没有收藏任何函数</p>
              <p className="empty-hint">浏览函数列表，点击星标按钮添加收藏</p>
            </div>
          ) : (
            <div className="favorite-items">
              {functions.map(func => (
                <div
                  key={func.id}
                  className="favorite-item"
                  onClick={() => onSelectFunction(func)}
                >
                  <div className="favorite-item-info">
                    <h3 className="favorite-function-name">{func.name}</h3>
                    <p className="favorite-function-description">{func.description}</p>
                  </div>
                  <button
                    className="favorite-btn favorited"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(func.id);
                    }}
                    title="取消收藏"
                  >
                    <Heart size={16} fill="currentColor" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
