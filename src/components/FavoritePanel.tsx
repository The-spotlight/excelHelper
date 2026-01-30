import { ExcelFunction } from '../types';
import './FavoritePanel.css';

interface FavoritePanelProps {
  functions: ExcelFunction[];
  onClose: () => void;
  onSelectFunction: (func: ExcelFunction) => void;
  onToggleFavorite: (functionId: string) => void;
}

export default function FavoritePanel({ 
  functions, 
  onClose, 
  onSelectFunction, 
  onToggleFavorite 
}: FavoritePanelProps) {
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
                      onToggleFavorite(func.id);
                    }}
                    title="取消收藏"
                  >
                    ★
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
