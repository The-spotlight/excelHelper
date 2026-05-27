import { useState, useCallback } from 'react';
import Header from './components/Header';
import FunctionList from './components/FunctionList';
import FunctionDetail from './components/FunctionDetail';
import { excelFunctions } from './data/functions';
import { ExcelFunction } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import './App.css';

const MAX_RECENT = 10;

function App() {
  const [selectedFunction, setSelectedFunction] = useState<ExcelFunction | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [favorites, setFavorites] = useLocalStorage<string[]>('excel-helper-favorites', []);
  const [recentViews, setRecentViews] = useLocalStorage<string[]>('excel-helper-recent', []);

  const filteredFunctions = excelFunctions.filter(func => {
    const matchesSearch = func.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         func.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || func.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSelectFunction = useCallback((func: ExcelFunction) => {
    setSelectedFunction(func);
    setRecentViews(prev => {
      const filtered = prev.filter(id => id !== func.id);
      return [func.id, ...filtered].slice(0, MAX_RECENT);
    });
  }, [setRecentViews]);

  const toggleFavorite = useCallback((funcId: string) => {
    setFavorites(prev =>
      prev.includes(funcId) ? prev.filter(id => id !== funcId) : [...prev, funcId]
    );
  }, [setFavorites]);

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
            allFunctions={excelFunctions}
            selectedFunction={selectedFunction}
            onSelectFunction={handleSelectFunction}
            favorites={favorites}
            recentIds={recentViews}
            onToggleFavorite={toggleFavorite}
          />
          <FunctionDetail
            function={selectedFunction}
            onClose={() => setSelectedFunction(null)}
            isFavorited={selectedFunction ? favorites.includes(selectedFunction.id) : false}
            onToggleFavorite={selectedFunction ? () => toggleFavorite(selectedFunction.id) : () => {}}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
