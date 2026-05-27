import { useEffect, useCallback, useMemo, useState } from 'react';
import Header from './components/Header';
import FunctionList from './components/FunctionList';
import FunctionDetail from './components/FunctionDetail';
import ComparisonPanel from './components/ComparisonPanel';
import { excelFunctions } from './data/functions';
import { ExcelFunction } from './types';
import {
  safeSetLS,
  loadArray,
  loadSet,
  toggleFavorite,
  addToRecent,
  addTag,
  removeTag,
  markAsViewed,
  migrateOldData,
  LS_KEYS,
} from './utils/storage';
import './App.css';

type TabType = 'all' | 'recent' | 'favorites';

migrateOldData();

function App() {
  const [selectedFunction, setSelectedFunction] = useState<ExcelFunction | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [favorites, setFavorites] = useState<Set<string>>(() => loadSet(LS_KEYS.favorites));
  const [recentViewed, setRecentViewed] = useState<string[]>(() => loadArray(LS_KEYS.recent));
  const [tags, setTags] = useState<Record<string, string[]>>(() => {
    const raw = localStorage.getItem(LS_KEYS.tags);
    try {
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const [viewedFunctions, setViewedFunctions] = useState<Set<string>>(() => loadSet(LS_KEYS.viewed));
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [compareSelection, setCompareSelection] = useState<string[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [compareWarning, setCompareWarning] = useState('');

  // 选择数变为 0 或 2 时自动清除提示
  useEffect(() => {
    if (compareSelection.length === 0 || compareSelection.length === 2) {
      setCompareWarning('');
    }
  }, [compareSelection.length]);

  const handleToggleFavorite = useCallback((id: string) => {
    setFavorites(prev => {
      const next = toggleFavorite(prev, id);
      safeSetLS(LS_KEYS.favorites, JSON.stringify([...next]));
      return next;
    });
  }, []);

  const handleAddToRecent = useCallback((id: string) => {
    setRecentViewed(prev => {
      const next = addToRecent(prev, id);
      safeSetLS(LS_KEYS.recent, JSON.stringify(next));
      return next;
    });
  }, []);

  const handleMarkAsViewed = useCallback((id: string) => {
    setViewedFunctions(prev => {
      const next = markAsViewed(prev, id);
      safeSetLS(LS_KEYS.viewed, JSON.stringify([...next]));
      return next;
    });
  }, []);

  const handleSelectFunction = useCallback((func: ExcelFunction) => {
    handleAddToRecent(func.id);
    handleMarkAsViewed(func.id);
    setSelectedFunction(func);
  }, [handleAddToRecent, handleMarkAsViewed]);

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    Object.values(tags).forEach(funcTags => funcTags.forEach(t => tagSet.add(t)));
    return Array.from(tagSet);
  }, [tags]);

  const handleTagToggle = useCallback((tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  }, []);

  const handleAddTag = useCallback((funcId: string, tag: string) => {
    setTags(prev => {
      const next = addTag(prev, funcId, tag);
      safeSetLS(LS_KEYS.tags, JSON.stringify(next));
      return next;
    });
  }, []);

  const handleRemoveTag = useCallback((funcId: string, tag: string) => {
    setTags(prev => {
      const next = removeTag(prev, funcId, tag);
      safeSetLS(LS_KEYS.tags, JSON.stringify(next));
      return next;
    });
  }, []);

  const handleCompareSelect = useCallback((id: string) => {
    setCompareSelection(prev => {
      if (prev.includes(id)) {
        return prev.filter(i => i !== id);
      } else if (prev.length < 2) {
        return [...prev, id];
      }
      return prev;
    });
  }, []);

  // 不再需要 disabled；只有 2 个才开面板，少于 2 个显示页内提示，0 个无动作
  const handleCompareClick = useCallback(() => {
    if (compareSelection.length === 2) {
      setShowComparison(true);
    } else if (compareSelection.length > 0) {
      setCompareWarning('请选择两个函数进行对比');
    }
  }, [compareSelection]);

  const filteredBySearchAndCategory = excelFunctions.filter(func => {
    const matchesSearch = func.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         func.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || func.category === selectedCategory;
    const matchesTags = selectedTags.length === 0 ||
                       selectedTags.every(tag => (tags[func.id] || []).includes(tag));
    return matchesSearch && matchesCategory && matchesTags;
  });

  const filteredFunctions = (() => {
    if (activeTab === 'recent') {
      return recentViewed
        .filter(id => {
          const func = excelFunctions.find(f => f.id === id);
          if (!func) return false;
          const matchesSearch = func.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                               func.description.toLowerCase().includes(searchQuery.toLowerCase());
          const matchesCategory = selectedCategory === 'all' || func.category === selectedCategory;
          const matchesTags = selectedTags.length === 0 ||
                             selectedTags.every(tag => (tags[func.id] || []).includes(tag));
          return matchesSearch && matchesCategory && matchesTags;
        })
        .map(id => excelFunctions.find(f => f.id === id)!)
        .filter(Boolean);
    }
    if (activeTab === 'favorites') {
      return filteredBySearchAndCategory.filter(func => favorites.has(func.id));
    }
    return filteredBySearchAndCategory;
  })();

  const comparisonFuncs = showComparison && compareSelection.length === 2
    ? [
        excelFunctions.find(f => f.id === compareSelection[0]),
        excelFunctions.find(f => f.id === compareSelection[1]),
      ].filter(Boolean) as ExcelFunction[]
    : null;

  return (
    <div className="app">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        viewedCount={viewedFunctions.size}
        favoriteCount={favorites.size}
        totalCount={excelFunctions.length}
      />
      <main className="main-content">
        <div className="content-wrapper">
          <FunctionList
            functions={filteredFunctions}
            selectedFunction={selectedFunction}
            onSelectFunction={handleSelectFunction}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            recentCount={recentViewed.length}
            tags={tags}
            allTags={allTags}
            selectedTags={selectedTags}
            onTagToggle={handleTagToggle}
            compareSelection={compareSelection}
            onCompareSelect={handleCompareSelect}
            onCompareClick={handleCompareClick}
            compareWarning={compareWarning}
          />
          <FunctionDetail
            function={selectedFunction}
            onClose={() => setSelectedFunction(null)}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            tags={tags}
            onAddTag={handleAddTag}
            onRemoveTag={handleRemoveTag}
          />
        </div>
      </main>
      {showComparison && comparisonFuncs && comparisonFuncs.length === 2 && (
        <ComparisonPanel
          func1={comparisonFuncs[0]}
          func2={comparisonFuncs[1]}
          onClose={() => setShowComparison(false)}
        />
      )}
    </div>
  );
}

export default App;
