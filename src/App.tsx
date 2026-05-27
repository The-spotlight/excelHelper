import { useState } from 'react';
import Header from './components/Header';
import FunctionList from './components/FunctionList';
import FunctionDetail from './components/FunctionDetail';
import { excelFunctions } from './data/functions';
import { ExcelFunction } from './types';
import { safeSetItem, getJsonArray, getJsonStringSet } from './utils/storage';
import { addToRecent, toggleFavorite as toggleFavoritePure, RECENT_KEY, FAVORITES_KEY } from './utils/favorites';
import './App.css';

type TabType = 'all' | 'recent' | 'favorites';

function App() {
  const [selectedFunction, setSelectedFunction] = useState<ExcelFunction | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeTab, setActiveTab] = useState<TabType>('all');

  // Initialise from localStorage (safe — never throws)
  const [favorites, setFavorites] = useState<Set<string>>(() => getJsonStringSet(FAVORITES_KEY));
  const [recentIds, setRecentIds] = useState<string[]>(() => getJsonArray(RECENT_KEY));

  // Synchronous persist inside the updater — fixes the useEffect race condition.
  // Each state transition writes the exact value that becomes the new state,
  // so rapid successive calls can never clobber each other.
  const handleSelectFunction = (func: ExcelFunction) => {
    setSelectedFunction(func);
    setRecentIds(prev => {
      const next = addToRecent(prev, func.id);
      safeSetItem(RECENT_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleToggleFavorite = (id: string) => {
    setFavorites(prev => {
      const next = toggleFavoritePure(prev, id);
      safeSetItem(FAVORITES_KEY, JSON.stringify([...next]));
      return next;
    });
  };

  const favoriteFunctions = excelFunctions.filter(f => favorites.has(f.id));
  const recentFunctions = recentIds
    .map(id => excelFunctions.find(f => f.id === id))
    .filter((f): f is ExcelFunction => !!f);

  const getTabFunctions = () => {
    if (activeTab === 'all') {
      return excelFunctions.filter(func => {
        const matchesSearch = func.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                             func.description.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory = selectedCategory === 'all' || func.category === selectedCategory;
        return matchesSearch && matchesCategory;
      });
    }
    const list = activeTab === 'recent' ? recentFunctions : favoriteFunctions;
    return list.filter(func => {
      return func.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
             func.description.toLowerCase().includes(searchQuery.toLowerCase());
    });
  };

  const tabFunctions = getTabFunctions();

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
            functions={tabFunctions}
            totalFunctions={excelFunctions.length}
            selectedFunction={selectedFunction}
            onSelectFunction={handleSelectFunction}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            recentCount={recentFunctions.length}
          />
          <FunctionDetail
            function={selectedFunction}
            onClose={() => setSelectedFunction(null)}
            isFavorited={selectedFunction ? favorites.has(selectedFunction.id) : false}
            onToggleFavorite={handleToggleFavorite}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
