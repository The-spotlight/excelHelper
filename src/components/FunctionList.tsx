import { useState, useMemo } from 'react';
import { Heart } from 'lucide-react';
import { ExcelFunction } from '../types';
import './FunctionList.css';

type ListTab = 'all' | 'recent' | 'favorite';

interface FunctionListProps {
  functions: ExcelFunction[];
  selectedFunction: ExcelFunction | null;
  onSelectFunction: (func: ExcelFunction) => void;
  recentFunctions: ExcelFunction[];
  favoriteFunctions: ExcelFunction[];
  isFavorite: (id: string) => boolean;
  onToggleFavorite: (id: string) => void;
  searchQuery: string;
  selectedCategory: string;
}

function matchesFilter(func: ExcelFunction, searchQuery: string, selectedCategory: string): boolean {
  const q = searchQuery.toLowerCase();
  const matchesSearch = !q ||
    func.name.toLowerCase().includes(q) ||
    func.description.toLowerCase().includes(q);
  const matchesCategory = selectedCategory === 'all' || func.category === selectedCategory;
  return matchesSearch && matchesCategory;
}

export default function FunctionList({
  functions,
  selectedFunction,
  onSelectFunction,
  recentFunctions,
  favoriteFunctions,
  isFavorite,
  onToggleFavorite,
  searchQuery,
  selectedCategory,
}: FunctionListProps) {
  const [activeTab, setActiveTab] = useState<ListTab>('all');

  const { displayList, allCount, recentCount, favoriteCount } = useMemo(() => {
    const all = functions; // already filtered by App for "all" tab
    const recent = recentFunctions.filter(f => matchesFilter(f, searchQuery, selectedCategory));
    const favorite = favoriteFunctions.filter(f => matchesFilter(f, searchQuery, selectedCategory));
    const list = activeTab === 'recent' ? recent : activeTab === 'favorite' ? favorite : all;
    return { displayList: list, allCount: all.length, recentCount: recent.length, favoriteCount: favorite.length };
  }, [functions, recentFunctions, favoriteFunctions, searchQuery, selectedCategory, activeTab]);

  return (
    <div className="function-list">
      <div className="function-list-header">
        <h2>函数列表</h2>
      </div>

      <div className="function-list-tabs">
        <button
          className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          全部
          <span className="tab-badge">{allCount}</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'recent' ? 'active' : ''}`}
          onClick={() => setActiveTab('recent')}
        >
          最近
          <span className="tab-badge">{recentCount}</span>
        </button>
        <button
          className={`tab-btn ${activeTab === 'favorite' ? 'active' : ''}`}
          onClick={() => setActiveTab('favorite')}
        >
          收藏
          <span className="tab-badge">{favoriteCount}</span>
        </button>
      </div>

      <div className="function-items">
        {displayList.length === 0 ? (
          <div className="empty-state">
            {activeTab === 'all' && (
              <>
                <p>没有找到匹配的函数</p>
                <p className="empty-hint">尝试调整搜索条件或选择其他分类</p>
              </>
            )}
            {activeTab === 'favorite' && (
              <>
                <p>还没有收藏的函数</p>
                <p className="empty-hint">点击心形图标添加</p>
              </>
            )}
            {activeTab === 'recent' && (
              <>
                <p>还没有查看记录</p>
                <p className="empty-hint">点击函数开始学习吧</p>
              </>
            )}
          </div>
        ) : (
          displayList.map(func => (
            <div
              key={func.id}
              className={`function-item ${selectedFunction?.id === func.id ? 'active' : ''}`}
              onClick={() => onSelectFunction(func)}
            >
              <div className="function-item-header">
                <h3 className="function-name">{func.name}</h3>
                <div className="function-item-actions">
                  <button
                    className={`fav-btn ${isFavorite(func.id) ? 'filled' : ''}`}
                    onClick={(e) => { e.stopPropagation(); onToggleFavorite(func.id); }}
                    title={isFavorite(func.id) ? '取消收藏' : '添加收藏'}
                  >
                    <Heart size={15} fill={isFavorite(func.id) ? 'currentColor' : 'none'} />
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
