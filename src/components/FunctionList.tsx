import { Heart, GitCompare } from 'lucide-react';
import { ExcelFunction } from '../types';
import './FunctionList.css';

type TabType = 'all' | 'recent' | 'favorites';

interface FunctionListProps {
  functions: ExcelFunction[];
  selectedFunction: ExcelFunction | null;
  onSelectFunction: (func: ExcelFunction) => void;
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  favorites: Set<string>;
  onToggleFavorite: (id: string) => void;
  recentCount: number;
  compareIds: Set<string>;
  onToggleCompare: (id: string) => void;
  onOpenCompare: () => void;
  compareHint: string;
  tags: Record<string, string[]>;
}

const tabs: { key: TabType; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'recent', label: '最近' },
  { key: 'favorites', label: '收藏' },
];

const emptyMessages: Record<TabType, { title: string; hint: string }> = {
  all: { title: '没有找到匹配的函数', hint: '尝试调整搜索条件或选择其他分类' },
  recent: { title: '还没有查看记录', hint: '点击函数开始学习吧' },
  favorites: { title: '还没有收藏的函数', hint: '点击心形图标添加' },
};

export default function FunctionList({
  functions,
  selectedFunction,
  onSelectFunction,
  activeTab,
  onTabChange,
  favorites,
  onToggleFavorite,
  recentCount,
  compareIds,
  onToggleCompare,
  onOpenCompare,
  compareHint,
  tags,
}: FunctionListProps) {
  const tabCounts: Record<TabType, number> = {
    all: functions.length,
    recent: recentCount,
    favorites: favorites.size,
  };

  return (
    <div className="function-list">
      <div className="function-list-header">
        <h2>函数列表</h2>
        <div className="function-list-header-right">
          {compareIds.size > 0 && (
            <button className="compare-btn" onClick={onOpenCompare} title="对比选中的函数">
              <GitCompare size={16} />
              对比({compareIds.size})
            </button>
          )}
          {compareHint && <span className="compare-hint">{compareHint}</span>}
          <span className="function-count">{functions.length} 个函数</span>
        </div>
      </div>
      <div className="tab-bar">
        {tabs.map(tab => (
          <button
            key={tab.key}
            className={`tab-btn ${activeTab === tab.key ? 'active' : ''}`}
            onClick={() => onTabChange(tab.key)}
          >
            {tab.label}
            <span className="tab-count">{tabCounts[tab.key]}</span>
          </button>
        ))}
      </div>
      <div className="function-items">
        {functions.length === 0 ? (
          <div className="empty-state">
            <p>{emptyMessages[activeTab].title}</p>
            <p className="empty-hint">{emptyMessages[activeTab].hint}</p>
          </div>
        ) : (
          functions.map(func => {
            const funcTags = tags[func.id] || [];
            return (
              <div
                key={func.id}
                className={`function-item ${selectedFunction?.id === func.id ? 'active' : ''}`}
                onClick={() => onSelectFunction(func)}
              >
                <div className="function-item-header">
                  <label
                    className="compare-checkbox"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      type="checkbox"
                      checked={compareIds.has(func.id)}
                      onChange={() => onToggleCompare(func.id)}
                      disabled={!compareIds.has(func.id) && compareIds.size >= 2}
                    />
                    <span className="checkbox-custom"></span>
                  </label>
                  <h3 className="function-name">{func.name}</h3>
                  <span className="function-category">{func.category}</span>
                  <button
                    className="favorite-btn"
                    onClick={(e) => { e.stopPropagation(); onToggleFavorite(func.id); }}
                    title={favorites.has(func.id) ? '取消收藏' : '添加收藏'}
                  >
                    <Heart
                      size={18}
                      fill={favorites.has(func.id) ? 'currentColor' : 'none'}
                    />
                  </button>
                </div>
                <p className="function-description">{func.description}</p>
                {funcTags.length > 0 && (
                  <div className="function-tags">
                    {funcTags.map(tag => (
                      <span key={tag} className="function-tag">{tag}</span>
                    ))}
                  </div>
                )}
                <div className="function-meta">
                  <span className="function-examples-count">
                    {func.examples.length} 个示例
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
