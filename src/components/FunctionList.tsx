import { useState, useMemo } from 'react';
import { Heart } from 'lucide-react';
import { ExcelFunction } from '../types';
import './FunctionList.css';

type TabType = 'all' | 'recent' | 'favorites';

interface FunctionListProps {
  functions: ExcelFunction[];
  allFunctions: ExcelFunction[];
  selectedFunction: ExcelFunction | null;
  onSelectFunction: (func: ExcelFunction) => void;
  favorites: string[];
  recentIds: string[];
  onToggleFavorite: (id: string) => void;
}

export default function FunctionList({
  functions,
  allFunctions,
  selectedFunction,
  onSelectFunction,
  favorites,
  recentIds,
  onToggleFavorite,
}: FunctionListProps) {
  const [activeTab, setActiveTab] = useState<TabType>('all');

  const filteredIds = useMemo(() => new Set(functions.map(f => f.id)), [functions]);

  const recentFunctions = useMemo(
    () => recentIds
      .map(id => allFunctions.find(f => f.id === id))
      .filter((f): f is ExcelFunction => f !== undefined && filteredIds.has(f.id)),
    [recentIds, allFunctions, filteredIds],
  );

  const favoriteFunctions = useMemo(
    () => allFunctions.filter(f => favorites.includes(f.id) && filteredIds.has(f.id)),
    [allFunctions, favorites, filteredIds],
  );

  const displayFunctions = activeTab === 'recent'
    ? recentFunctions
    : activeTab === 'favorites'
      ? favoriteFunctions
      : functions;

  return (
    <div className="function-list">
      <div className="function-list-header">
        <h2>函数列表</h2>
        <span className="function-count">{displayFunctions.length} 个函数</span>
      </div>
      <div className="function-tabs">
        <button
          className={`function-tab ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          全部
          <span className="tab-count">{functions.length}</span>
        </button>
        <button
          className={`function-tab ${activeTab === 'recent' ? 'active' : ''}`}
          onClick={() => setActiveTab('recent')}
        >
          最近
          <span className="tab-count">{recentFunctions.length}</span>
        </button>
        <button
          className={`function-tab ${activeTab === 'favorites' ? 'active' : ''}`}
          onClick={() => setActiveTab('favorites')}
        >
          收藏
          <span className="tab-count">{favoriteFunctions.length}</span>
        </button>
      </div>
      <div className="function-items">
        {displayFunctions.length === 0 ? (
          <div className="empty-state">
            {activeTab === 'all' && (
              <>
                <p>没有找到匹配的函数</p>
                <p className="empty-hint">尝试调整搜索条件或选择其他分类</p>
              </>
            )}
            {activeTab === 'recent' && (
              <>
                <p>还没有查看记录</p>
                <p className="empty-hint">点击函数开始学习吧</p>
              </>
            )}
            {activeTab === 'favorites' && (
              <>
                <p>还没有收藏的函数</p>
                <p className="empty-hint">点击心形图标添加收藏</p>
              </>
            )}
          </div>
        ) : (
          displayFunctions.map(func => (
            <div
              key={func.id}
              className={`function-item ${selectedFunction?.id === func.id ? 'active' : ''}`}
              onClick={() => onSelectFunction(func)}
            >
              <div className="function-item-header">
                <h3 className="function-name">{func.name}</h3>
                <div className="function-item-actions">
                  <button
                    className={`favorite-btn ${favorites.includes(func.id) ? 'is-favorited' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(func.id);
                    }}
                    title={favorites.includes(func.id) ? '取消收藏' : '收藏'}
                  >
                    <Heart
                      size={16}
                      fill={favorites.includes(func.id) ? 'currentColor' : 'none'}
                    />
                  </button>
                  <span className="function-category">{func.category}</span>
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
