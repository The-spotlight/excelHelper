import { ExcelFunction } from '../types';
import { useFavorites } from '../hooks/useFavorites';
import { Heart } from 'lucide-react';
import './FunctionList.css';

interface FunctionListProps {
  functions: ExcelFunction[];
  selectedFunction: ExcelFunction | null;
  onSelectFunction: (func: ExcelFunction) => void;
}

export default function FunctionList({ functions, selectedFunction, onSelectFunction }: FunctionListProps) {
  const { toggleFavorite, isFavorited } = useFavorites();

  const handleFavoriteClick = (e: React.MouseEvent, func: ExcelFunction) => {
    e.stopPropagation(); // 阻止事件冒泡，避免触发函数选择
    toggleFavorite(func.id);
  };

  return (
    <div className="function-list">
      <div className="function-list-header">
        <h2>函数列表</h2>
        <span className="function-count">{functions.length} 个函数</span>
      </div>
      <div className="function-items">
        {functions.length === 0 ? (
          <div className="empty-state">
            <p>没有找到匹配的函数</p>
            <p className="empty-hint">尝试调整搜索条件或选择其他分类</p>
          </div>
        ) : (
          functions.map(func => (
            <div
              key={func.id}
              className={`function-item ${selectedFunction?.id === func.id ? 'active' : ''}`}
              onClick={() => onSelectFunction(func)}
            >
              <div className="function-item-header">
                <h3 className="function-name">{func.name}</h3>
                <div className="function-item-actions">
                  <span className="function-category">{func.category}</span>
                  <button
                    className={`favorite-btn ${isFavorited(func.id) ? 'active' : ''}`}
                    onClick={(e) => handleFavoriteClick(e, func)}
                    title={isFavorited(func.id) ? '取消收藏' : '添加收藏'}
                  >
                    <Heart size={16} fill={isFavorited(func.id) ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>
              <p className="function-description">{func.description}</p>
              <div className="function-meta">
                <span className="function-examples-count">
                  {func.examples.length} 个示例
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
