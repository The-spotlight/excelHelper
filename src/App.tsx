import { useState } from 'react';
import Header from './components/Header';
import FunctionList from './components/FunctionList';
import FunctionDetail from './components/FunctionDetail';
import FavoritePanel from './components/FavoritePanel';
import { useFavorites } from './hooks/useFavorites';
import { excelFunctions } from './data/functions';
import { ExcelFunction } from './types';
import './App.css';

function App() {
  const [selectedFunction, setSelectedFunction] = useState<ExcelFunction | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showFavorites, setShowFavorites] = useState(false);
  const { favorites } = useFavorites();

  // 过滤函数列表
  const filteredFunctions = excelFunctions.filter(func => {
    const matchesSearch = func.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         func.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || func.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // 获取收藏的函数列表
  const favoriteFunctions = excelFunctions.filter(func => favorites.includes(func.id));

  return (
    <div className="app">
      <Header 
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        onToggleFavorites={() => setShowFavorites(!showFavorites)}
        favoriteCount={favorites.length}
      />
      <main className="main-content">
        <div className="content-wrapper">
          <FunctionList
            functions={filteredFunctions}
            selectedFunction={selectedFunction}
            onSelectFunction={setSelectedFunction}
          />
          <FunctionDetail
            function={selectedFunction}
            onClose={() => setSelectedFunction(null)}
          />
        </div>
      </main>
      {showFavorites && (
        <FavoritePanel
          functions={favoriteFunctions}
          onClose={() => setShowFavorites(false)}
          onSelectFunction={setSelectedFunction}
        />
      )}
    </div>
  );
}

export default App;
