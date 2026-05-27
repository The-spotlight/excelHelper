import { useState, useCallback, useMemo } from 'react';
import Header from './components/Header';
import FunctionList from './components/FunctionList';
import FunctionDetail from './components/FunctionDetail';
import ComparePanel from './components/ComparePanel';
import { excelFunctions } from './data/functions';
import { ExcelFunction, FunctionTags } from './types';
import {
  safeSetLS, loadArray, loadSet, toggleFavorite, addToRecent,
  loadTags, saveTags, loadViewed, saveViewed, addViewed
} from './utils/storage';
import './App.css';

type TabType = 'all' | 'recent' | 'favorites';

function App() {
  const [selectedFunction, setSelectedFunction] = useState<ExcelFunction | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [favorites, setFavorites] = useState<Set<string>>(() => loadSet('excel-favorites'));
  const [recentViewed, setRecentViewed] = useState<string[]>(() => loadArray('excel-recent'));

  // New: tags
  const [functionTags, setFunctionTags] = useState<FunctionTags>(() => loadTags());
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // New: viewed
  const [viewedFunctions, setViewedFunctions] = useState<Set<string>>(() => loadViewed());

  // New: compare
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [compareWarning, setCompareWarning] = useState('');

  // ── Derived data ──
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    Object.values(functionTags).forEach(tags => tags.forEach(t => tagSet.add(t)));
    return Array.from(tagSet).sort();
  }, [functionTags]);

  // ── Handlers ──
  const handleToggleFavorite = useCallback((id: string) => {
    setFavorites(prev => {
      const next = toggleFavorite(prev, id);
      safeSetLS('excel-favorites', JSON.stringify([...next]));
      return next;
    });
  }, []);

  const handleAddToRecent = useCallback((id: string) => {
    setRecentViewed(prev => {
      const next = addToRecent(prev, id);
      safeSetLS('excel-recent', JSON.stringify(next));
      return next;
    });
  }, []);

  const handleSelectFunction = useCallback((func: ExcelFunction) => {
    handleAddToRecent(func.id);
    // Mark as viewed
    setViewedFunctions(prev => {
      const next = addViewed(prev, func.id);
      saveViewed(next);
      return next;
    });
    setSelectedFunction(func);
  }, [handleAddToRecent]);

  // ── Tag handlers ──
  const handleAddTag = useCallback((funcId: string, tag: string) => {
    const trimmed = tag.trim();
    if (!trimmed) return;
    setFunctionTags(prev => {
      const existing = prev[funcId] || [];
      if (existing.includes(trimmed)) return prev;
      const next = { ...prev, [funcId]: [...existing, trimmed] };
      saveTags(next);
      return next;
    });
  }, []);

  const handleRemoveTag = useCallback((funcId: string, tag: string) => {
    setFunctionTags(prev => {
      const existing = prev[funcId] || [];
      const next = { ...prev, [funcId]: existing.filter(t => t !== tag) };
      if (next[funcId].length === 0) delete next[funcId];
      saveTags(next);
      return next;
    });
  }, []);

  const handleToggleTagFilter = useCallback((tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  }, []);

  // ── Compare handlers ──
  const handleToggleCompare = useCallback((id: string) => {
    setCompareIds(prev => {
      if (prev.includes(id)) return prev.filter(i => i !== id);
      if (prev.length >= 2) return prev;
      return [...prev, id];
    });
    setCompareWarning('');
  }, []);

  const handleStartCompare = useCallback(() => {
    if (compareIds.length < 2) {
      setCompareWarning('请选择两个函数进行对比');
      return;
    }
    setShowCompare(true);
    setCompareWarning('');
  }, [compareIds]);

  const handleCloseCompare = useCallback(() => {
    setShowCompare(false);
  }, []);

  // ── Filtering: each condition as an independent predicate ──
  const matchesSearchQuery = useCallback((func: ExcelFunction) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return func.name.toLowerCase().includes(q) ||
           func.description.toLowerCase().includes(q);
  }, [searchQuery]);

  const matchesSelectedCategory = useCallback((func: ExcelFunction) => {
    return selectedCategory === 'all' || func.category === selectedCategory;
  }, [selectedCategory]);

  const matchesAllSelectedTags = useCallback((func: ExcelFunction) => {
    if (selectedTags.length === 0) return true;
    const funcTags = functionTags[func.id] || [];
    return selectedTags.every(tag => funcTags.includes(tag));
  }, [selectedTags, functionTags]);

  const filteredFunctions = (() => {
    const applyFilters = (list: ExcelFunction[]) =>
      list.filter(f => matchesSearchQuery(f) && matchesSelectedCategory(f) && matchesAllSelectedTags(f));

    if (activeTab === 'recent') {
      const recentFuncs = recentViewed
        .map(id => excelFunctions.find(f => f.id === id))
        .filter((f): f is ExcelFunction => f !== undefined);
      return applyFilters(recentFuncs);
    }
    if (activeTab === 'favorites') {
      return applyFilters(excelFunctions).filter(func => favorites.has(func.id));
    }
    return applyFilters(excelFunctions);
  })();

  // Compare functions for the panel
  const compareFuncA = compareIds[0] ? excelFunctions.find(f => f.id === compareIds[0]) : null;
  const compareFuncB = compareIds[1] ? excelFunctions.find(f => f.id === compareIds[1]) : null;

  return (
    <div className="app">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        allTags={allTags}
        selectedTags={selectedTags}
        onToggleTagFilter={handleToggleTagFilter}
        favoritesCount={favorites.size}
        viewedCount={viewedFunctions.size}
        totalFunctions={excelFunctions.length}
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
            functionTags={functionTags}
            compareIds={compareIds}
            onToggleCompare={handleToggleCompare}
            onCompare={handleStartCompare}
            compareWarning={compareWarning}
          />
          <FunctionDetail
            function={selectedFunction}
            onClose={() => setSelectedFunction(null)}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            functionTags={functionTags}
            onAddTag={handleAddTag}
            onRemoveTag={handleRemoveTag}
            allTags={allTags}
          />
        </div>
      </main>

      {showCompare && compareFuncA && compareFuncB && (
        <ComparePanel
          funcA={compareFuncA}
          funcB={compareFuncB}
          onClose={handleCloseCompare}
        />
      )}
    </div>
  );
}

export default App;
