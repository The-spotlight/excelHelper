import { Search, Star } from 'lucide-react';
import { categories } from '../data/functions';
import './Header.css';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  favoritesCount: number;
}

export default function Header({ searchQuery, onSearchChange, selectedCategory, onCategoryChange, favoritesCount }: HeaderProps) {
  return (
    <header className="header" role="banner">
      <div className="header-content">
        <div className="header-title">
          <h1>📊 Excel函数学习助手</h1>
          <p>轻松学会Excel函数，从小白到高手</p>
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
          <button
            className={`category-btn favorites-btn ${selectedCategory === 'favorites' ? 'active' : ''}`}
            onClick={() => onCategoryChange('favorites')}
          >
            <Star size={16} fill={selectedCategory === 'favorites' ? 'currentColor' : 'none'} />
            <span>我的收藏</span>
            {favoritesCount > 0 && <span className="favorites-count">{favoritesCount}</span>}
          </button>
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
    </header>
  );
}
