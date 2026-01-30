import { useState, useEffect } from 'react';
import Header from './components/Header';
import FunctionList from './components/FunctionList';
import FunctionDetail from './components/FunctionDetail';
import FavoritePanel from './components/FavoritePanel';
import { excelFunctions } from './data/functions';
import { ExcelFunction } from './types';
import './App.css';

function App() {
  const [selectedFunction, setSelectedFunction] = useState<ExcelFunction | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [favoriteFunctionIds, setFavoriteFunctionIds] = useState<string[]>([]);
  const [showFavorites, setShowFavorites] = useState(false);

  // 从localStorage加载收藏数据
  useEffect(() => {
    const savedFavorites = localStorage.getItem('favoriteFunctions');
    if (savedFavorites) {
      try {
        setFavoriteFunctionIds(JSON.parse(savedFavorites));
      } catch (error) {
        console.error('Failed to parse favorite functions:', error);
      }
    }
  }, []);

  // 保存收藏数据到localStorage
  useEffect(() => {
    localStorage.setItem('favoriteFunctions', JSON.stringify(favoriteFunctionIds));
  }, [favoriteFunctionIds]);

  // 切换函数的收藏状态
  const toggleFavorite = (functionId: string) => {
    setFavoriteFunctionIds(prev => {
      if (prev.includes(functionId)) {
        return prev.filter(id => id !== functionId);
      } else {
        return [...prev, functionId];
      }
    });
  };

  // 获取带收藏状态的函数列表
  const getFunctionsWithFavoriteStatus = () => {
    return excelFunctions.map(func => ({
      ...func,
      isFavorite: favoriteFunctionIds.includes(func.id)
    }));
  };

  const filteredFunctions = getFunctionsWithFavoriteStatus().filter(func => {
    const matchesSearch = func.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         func.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || func.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // 获取收藏的函数列表
  const favoriteFunctions = getFunctionsWithFavoriteStatus().filter(func => 
    favoriteFunctionIds.includes(func.id)
  );

  return (
    <div className="app">
      <Header 
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        onToggleFavorites={() => setShowFavorites(!showFavorites)}
        favoriteCount={favoriteFunctionIds.length}
      />
      <main className="main-content">
        <div className="content-wrapper">
          <FunctionList
            functions={filteredFunctions}
            selectedFunction={selectedFunction}
            onSelectFunction={setSelectedFunction}
            onToggleFavorite={toggleFavorite}
          />
          <FunctionDetail
            function={selectedFunction}
            onClose={() => setSelectedFunction(null)}
            onToggleFavorite={toggleFavorite}
          />
        </div>
      </main>
      {showFavorites && (
        <FavoritePanel
          functions={favoriteFunctions}
          onClose={() => setShowFavorites(false)}
          onSelectFunction={setSelectedFunction}
          onToggleFavorite={toggleFavorite}
        />
      )}
    </div>
  );
}

export default App;
