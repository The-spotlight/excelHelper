import { useState, useCallback } from 'react';
import Header from './components/Header';
import FunctionList from './components/FunctionList';
import FunctionDetail from './components/FunctionDetail';
import { excelFunctions } from './data/functions';
import { ExcelFunction } from './types';
import { safeSetLS, loadArray, loadSet, toggleFavorite, addToRecent } from './utils/storage';
import './App.css';

type TabType = 'all' | 'recent' | 'favorites';

function App() {
  const [selectedFunction, setSelectedFunction] = useState<ExcelFunction | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [favorites, setFavorites] = useState<Set<string>>(() => loadSet('excel-favorites'));
  const [recentViewed, setRecentViewed] = useState<string[]>(() => loadArray('excel-recent'));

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
  }, [handleAddToRecent]);

  const filteredBySearchAndCategory = excelFunctions.filter(func => {
    const matchesSearch = func.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         func.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || func.category === selectedCategory;
    return matchesSearch && matchesCategory;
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
          return matchesSearch && matchesCategory;
        })
        .map(id => excelFunctions.find(f => f.id === id)!)
        .filter(Boolean);
    }
    if (activeTab === 'favorites') {
      return filteredBySearchAndCategory.filter(func => favorites.has(func.id));
    }
    return filteredBySearchAndCategory;
  })();

  return (
    <div className="app">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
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
          />
          <FunctionDetail
            function={selectedFunction}
            onClose={() => setSelectedFunction(null)}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
