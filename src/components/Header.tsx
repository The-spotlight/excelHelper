import { Search, Clock } from 'lucide-react';
import { categories } from '../data/functions';
import HistoryPanel from './HistoryPanel';
import { HistoryRecord } from '../types';
import './Header.css';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  showHistoryPanel: boolean;
  onToggleHistory: () => void;
  history: HistoryRecord[];
  onHistorySelect: (functionId: string) => void;
  onDeleteHistory: (functionId: string) => void;
  onClearHistory: () => void;
}

export default function Header({ 
  searchQuery, 
  onSearchChange, 
  selectedCategory, 
  onCategoryChange,
  showHistoryPanel,
  onToggleHistory,
  history,
  onHistorySelect,
  onDeleteHistory,
  onClearHistory
}: HeaderProps) {
  return (
    <header className="header">
      <div className="header-content">
        <div className="header-top">
          <div className="header-title">
            <h1>📊 Excel函数学习助手</h1>
            <p>轻松学会Excel函数，从小白到高手</p>
          </div>
          <button 
            className="history-btn"
            onClick={onToggleHistory}
            title="浏览历史"
          >
            <Clock size={20} />
            {history.length > 0 && (
              <span className="history-badge">{history.length}</span>
            )}
          </button>
        </div>
        <div className="header-search">
          <div className="search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="搜索函数名称或描述..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="search-input"
            />
          </div>
        </div>
        <div className="category-filters">
          {categories.map(cat => (
            <button
              key={cat.id}
              className={`category-btn ${selectedCategory === cat.id ? 'active' : ''}`}
              onClick={() => onCategoryChange(cat.id)}
              style={{ '--category-color': cat.color } as React.CSSProperties}
            >
              <span>{cat.icon}</span>
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
      </div>
      <HistoryPanel
        isOpen={showHistoryPanel}
        history={history}
        onSelect={onHistorySelect}
        onDelete={onDeleteHistory}
        onClear={onClearHistory}
        onClose={onToggleHistory}
      />
    </header>
  );
}
