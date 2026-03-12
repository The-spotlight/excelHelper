import { useState, useEffect } from 'react';
import Header from './components/Header';
import FunctionList from './components/FunctionList';
import FunctionDetail from './components/FunctionDetail';
import { excelFunctions } from './data/functions';
import { ExcelFunction } from './types';
import './App.css';

const FAVORITES_KEY = 'excel-helper-favorites';

function App() {
  const [selectedFunction, setSelectedFunction] = useState<ExcelFunction | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(FAVORITES_KEY);
    if (stored) {
      setFavorites(JSON.parse(stored));
    }
  }, []);

  const toggleFavorite = (funcId: string) => {
    const newFavorites = favorites.includes(funcId)
      ? favorites.filter(id => id !== funcId)
      : [...favorites, funcId];
    setFavorites(newFavorites);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
  };

  const filteredFunctions = excelFunctions.filter(func => {
    const matchesSearch = func.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         func.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || 
                           (selectedCategory === 'favorites' ? favorites.includes(func.id) : func.category === selectedCategory);
    return matchesSearch && matchesCategory;
  });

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
            onSelectFunction={setSelectedFunction}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
          />
          <FunctionDetail
            function={selectedFunction}
            onClose={() => setSelectedFunction(null)}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
