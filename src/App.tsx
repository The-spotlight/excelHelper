import { useState, useCallback, useMemo } from 'react';
import Header from './components/Header';
import FunctionList from './components/FunctionList';
import FunctionDetail from './components/FunctionDetail';
import ComparePanel from './components/ComparePanel';
import { excelFunctions } from './data/functions';
import { ExcelFunction } from './types';
import { safeSetLS, loadArray, loadSet, loadRecord, toggleFavorite, addToRecent } from './utils/storage';
import './App.css';

type TabType = 'all' | 'recent' | 'favorites';

function App() {
  const [selectedFunction, setSelectedFunction] = useState<ExcelFunction | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [favorites, setFavorites] = useState<Set<string>>(() => loadSet('excel-favorites'));
  const [recentViewed, setRecentViewed] = useState<string[]>(() => loadArray('excel-recent'));

  // Compare feature
  const [compareIds, setCompareIds] = useState<Set<string>>(new Set());
  const [showCompare, setShowCompare] = useState(false);

  // Custom tags
  const [tags, setTags] = useState<Record<string, string[]>>(() => loadRecord('excel-helper-tags'));
  const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set());

  // Learning stats
  const [viewedSet, setViewedSet] = useState<Set<string>>(() => loadSet('excel-helper-viewed'));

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
    setSelectedFunction(func);
    setViewedSet(prev => {
      if (prev.has(func.id)) return prev;
      const next = new Set(prev);
      next.add(func.id);
      safeSetLS('excel-helper-viewed', JSON.stringify([...next]));
      return next;
    });
  }, [handleAddToRecent]);

  // Compare handlers
  const handleToggleCompare = useCallback((id: string) => {
    setCompareIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else if (next.size < 2) {
        next.add(id);
      }
      return next;
    });
  }, []);

  const [compareHint, setCompareHint] = useState('');

  const handleOpenCompare = useCallback(() => {
    if (compareIds.size < 2) {
      setCompareHint('请勾选两个函数后再进行对比');
      setTimeout(() => setCompareHint(''), 2000);
      return;
    }
    setShowCompare(true);
  }, [compareIds]);

  const handleCloseCompare = useCallback(() => {
    setShowCompare(false);
  }, []);

  // Tag handlers
  const handleAddTag = useCallback((funcId: string, tag: string) => {
    setTags(prev => {
      const funcTags = prev[funcId] || [];
      if (funcTags.includes(tag)) return prev;
      const next = { ...prev, [funcId]: [...funcTags, tag] };
      safeSetLS('excel-helper-tags', JSON.stringify(next));
      return next;
    });
  }, []);

  const handleRemoveTag = useCallback((funcId: string, tag: string) => {
    setTags(prev => {
      const funcTags = prev[funcId] || [];
      const next = { ...prev, [funcId]: funcTags.filter(t => t !== tag) };
      if (next[funcId].length === 0) delete next[funcId];
      safeSetLS('excel-helper-tags', JSON.stringify(next));
      return next;
    });
  }, []);

  const handleToggleTagFilter = useCallback((tag: string) => {
    setSelectedTags(prev => {
      const next = new Set(prev);
      if (next.has(tag)) {
        next.delete(tag);
      } else {
        next.add(tag);
      }
      return next;
    });
  }, []);

  // All unique tags for filter
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    Object.values(tags).forEach(funcTags => {
      funcTags.forEach(t => tagSet.add(t));
    });
    return Array.from(tagSet).sort();
  }, [tags]);

  // Filtering: search ∩ category ∩ tags
  const matchesAllFilters = useCallback((func: ExcelFunction) => {
    const matchesSearch = func.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         func.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || func.category === selectedCategory;
    const matchesTags = selectedTags.size === 0 ||
      [...selectedTags].every(tag => (tags[func.id] || []).includes(tag));
    return matchesSearch && matchesCategory && matchesTags;
  }, [searchQuery, selectedCategory, selectedTags, tags]);

  const filteredFunctions = useMemo(() => {
    if (activeTab === 'recent') {
      return recentViewed
        .map(id => excelFunctions.find(f => f.id === id)!)
        .filter(func => func && matchesAllFilters(func));
    }
    if (activeTab === 'favorites') {
      return excelFunctions.filter(func => favorites.has(func.id) && matchesAllFilters(func));
    }
    return excelFunctions.filter(matchesAllFilters);
  }, [activeTab, recentViewed, favorites, matchesAllFilters]);

  // Compare data
  const compareFunctions = useMemo(() => {
    return [...compareIds].map(id => excelFunctions.find(f => f.id === id)!).filter(Boolean);
  }, [compareIds]);

  const totalFunctions = excelFunctions.length;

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
        viewedCount={viewedSet.size}
        totalFunctions={totalFunctions}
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
            onOpenCompare={handleOpenCompare}
            compareHint={compareHint}
            tags={tags}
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
      {showCompare && compareFunctions.length === 2 && (
        <ComparePanel
          funcA={compareFunctions[0]}
          funcB={compareFunctions[1]}
          onClose={handleCloseCompare}
        />
      )}
    </div>
  );
}

export default App;
