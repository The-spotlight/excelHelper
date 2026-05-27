import { useState, useCallback, useMemo } from 'react';
import Header from './components/Header';
import FunctionList from './components/FunctionList';
import FunctionDetail from './components/FunctionDetail';
import ComparePanel from './components/ComparePanel';
import { excelFunctions } from './data/functions';
import { ExcelFunction, TabType } from './types';
import { safeSetLS, loadArray, loadSet, toggleFavorite, addToRecent, loadTags, saveTags, loadViewed, saveViewed } from './utils/storage';
import './App.css';

function App() {
  const [selectedFunction, setSelectedFunction] = useState<ExcelFunction | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [favorites, setFavorites] = useState<Set<string>>(() => loadSet('excel-helper-favorites'));
  const [recentViewed, setRecentViewed] = useState<string[]>(() => loadArray('excel-helper-recent'));

  // 学习统计
  const [viewedFunctions, setViewedFunctions] = useState<Set<string>>(() => loadViewed());

  // 函数对比
  const [compareIds, setCompareIds] = useState<Set<string>>(new Set());
  const [showCompare, setShowCompare] = useState(false);
  const [compareHint, setCompareHint] = useState('');

  // 自定义标签
  const [tags, setTags] = useState<Record<string, string[]>>(() => loadTags());
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // 收集所有去重标签
  const allTags = useMemo(() => {
    const s = new Set<string>();
    for (const arr of Object.values(tags)) {
      for (const t of arr) s.add(t);
    }
    return [...s].sort();
  }, [tags]);

  const handleToggleFavorite = useCallback((id: string) => {
    setFavorites(prev => {
      const next = toggleFavorite(prev, id);
      safeSetLS('excel-helper-favorites', JSON.stringify([...next]));
      return next;
    });
  }, []);

  const handleAddToRecent = useCallback((id: string) => {
    setRecentViewed(prev => {
      const next = addToRecent(prev, id);
      safeSetLS('excel-helper-recent', JSON.stringify(next));
      return next;
    });
  }, []);

  const handleSelectFunction = useCallback((func: ExcelFunction) => {
    handleAddToRecent(func.id);
    setSelectedFunction(func);
    // 记录已查看
    setViewedFunctions(prev => {
      if (prev.has(func.id)) return prev;
      const next = new Set(prev);
      next.add(func.id);
      saveViewed(next);
      return next;
    });
  }, [handleAddToRecent]);

  // 对比勾选
  const handleToggleCompare = useCallback((id: string) => {
    setCompareIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        if (next.size >= 2) return prev; // 已满，不再添加
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleCompareClick = useCallback(() => {
    if (compareIds.size < 2) {
      setCompareHint('请先勾选两个函数再进行对比');
      setTimeout(() => setCompareHint(''), 2500);
      return;
    }
    setCompareHint('');
    setShowCompare(true);
  }, [compareIds.size]);

  // 标签操作
  const handleAddTag = useCallback((funcId: string, tag: string) => {
    const trimmed = tag.trim();
    if (!trimmed) return;
    setTags(prev => {
      const arr = prev[funcId] || [];
      if (arr.includes(trimmed)) return prev;
      const next = { ...prev, [funcId]: [...arr, trimmed] };
      saveTags(next);
      return next;
    });
  }, []);

  const handleRemoveTag = useCallback((funcId: string, tag: string) => {
    setTags(prev => {
      const arr = (prev[funcId] || []).filter(t => t !== tag);
      const next = { ...prev, [funcId]: arr };
      if (arr.length === 0) delete next[funcId];
      saveTags(next);
      return next;
    });
  }, []);

  const handleTagToggle = useCallback((tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  }, []);

  // 筛选管道
  const filteredBySearchAndCategory = excelFunctions.filter(func => {
    const matchesSearch = func.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         func.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || func.category === selectedCategory;
    const matchesTags = selectedTags.length === 0 ||
                        selectedTags.every(t => (tags[func.id] || []).includes(t));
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
                              selectedTags.every(t => (tags[func.id] || []).includes(t));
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

  // 对比面板的两个函数
  const compareArr = [...compareIds];
  const compareFuncA = excelFunctions.find(f => f.id === compareArr[0]);
  const compareFuncB = excelFunctions.find(f => f.id === compareArr[1]);

  return (
    <div className="app">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        allTags={allTags}
        selectedTags={selectedTags}
        onTagToggle={handleTagToggle}
        favoritesCount={favorites.size}
        viewedCount={viewedFunctions.size}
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
            compareIds={compareIds}
            onToggleCompare={handleToggleCompare}
            tags={tags}
          />
          <FunctionDetail
            function={selectedFunction}
            onClose={() => setSelectedFunction(null)}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            tags={selectedFunction ? (tags[selectedFunction.id] || []) : []}
            onAddTag={(tag) => selectedFunction && handleAddTag(selectedFunction.id, tag)}
            onRemoveTag={(tag) => selectedFunction && handleRemoveTag(selectedFunction.id, tag)}
          />
        </div>
        {compareIds.size > 0 && (
          <div className="compare-fab-wrapper">
            {compareHint && <span className="compare-hint">{compareHint}</span>}
            <button className="compare-fab" onClick={handleCompareClick}>
              对比 ({compareIds.size}/2)
            </button>
          </div>
        )}
      </main>
      {showCompare && compareFuncA && compareFuncB && (
        <ComparePanel
          funcA={compareFuncA}
          funcB={compareFuncB}
          onClose={() => setShowCompare(false)}
        />
      )}
    </div>
  );
}

export default App;
