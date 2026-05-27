import { Heart } from 'lucide-react';
import { useState, useCallback } from 'react';
import { ExcelFunction } from '../types';
import './FunctionList.css';

type TabType = 'all' | 'recent' | 'favorites';

interface FunctionListProps {
  functions: ExcelFunction[];
  totalFunctions: number;
  selectedFunction: ExcelFunction | null;
  onSelectFunction: (func: ExcelFunction) => void;
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  favorites: Set<string>;
  onToggleFavorite: (id: string) => void;
  recentCount: number;
}

export default function FunctionList({
  functions,
  totalFunctions,
  selectedFunction,
  onSelectFunction,
  activeTab,
  onTabChange,
  favorites,
  onToggleFavorite,
  recentCount,
}: FunctionListProps) {
  const [poppingId, setPoppingId] = useState<string | null>(null);

  const handleFavClick = useCallback((id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleFavorite(id);
    setPoppingId(id);
    setTimeout(() => setPoppingId(null), 300);
  }, [onToggleFavorite]);

  const favoriteCount = favorites.size;

  const getEmptyMessage = () => {
    if (activeTab === 'recent' && functions.length === 0) {
      return { main: '还没有查看记录', hint: '点击函数开始学习吧' };
    }
    if (activeTab === 'favorites' && functions.length === 0) {
      return { main: '还没有收藏的函数', hint: '点击心形图标添加' };
    }
    return { main: '没有找到匹配的函数', hint: '尝试调整搜索条件或选择其他分类' };
  };

  const emptyMsg = getEmptyMessage();

  const tabs: { key: TabType; label: string; count: number }[] = [
    { key: 'all', label: '全部', count: totalFunctions },
    { key: 'recent', label: '最近', count: recentCount },
    { key: 'favorites', label: '收藏', count: favoriteCount },
  ];

  return (
    <div className="function-list">
      <div className="function-list-header">
        <h2>函数列表</h2>
        <span className="function-count">{functions.length} 个函数</span>
      </div>
      <div className="function-tabs">
        {tabs.map(tab => (
          <button
            key={tab.key}
            className={`function-tab ${activeTab === tab.key ? 'active' : ''}`}
            onClick={() => onTabChange(tab.key)}
          >
            <span className="function-tab-label">{tab.label}</span>
            {tab.count > 0 && (
              <span className={`function-tab-badge ${activeTab === tab.key ? 'active' : ''}`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>
      <div className="function-items">
        {functions.length === 0 ? (
          <div className="empty-state">
            <p>{emptyMsg.main}</p>
            <p className="empty-hint">{emptyMsg.hint}</p>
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
                <div className="function-item-header-right">
                  <span className="function-category">{func.category}</span>
                  <button
                    className={`favorite-btn${favorites.has(func.id) ? ' favorited' : ''}${poppingId === func.id ? ' pop' : ''}`}
                    onClick={e => handleFavClick(func.id, e)}
                    title={favorites.has(func.id) ? '取消收藏' : '收藏'}
                    data-testid={`fav-list-${func.id}`}
                  >
                    <Heart size={16} fill={favorites.has(func.id) ? 'currentColor' : 'none'} />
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
