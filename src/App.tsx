import { useState, useEffect } from 'react';
import Header from './components/Header';
import FunctionList from './components/FunctionList';
import FunctionDetail from './components/FunctionDetail';
import { excelFunctions } from './data/functions';
import { ExcelFunction } from './types';
import './App.css';

const FAVORITES_STORAGE_KEY = 'excel-functions-favorites';

function App() {
  const [selectedFunction, setSelectedFunction] = useState<ExcelFunction | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 从本地存储加载收藏
  useEffect(() => {
    const savedFavorites = localStorage.getItem(FAVORITES_STORAGE_KEY);
    console.log('📥 从localStorage加载收藏:', savedFavorites);
    if (savedFavorites) {
      try {
        const parsed = JSON.parse(savedFavorites);
        console.log('✅ 解析成功:', parsed);
        setFavorites(parsed);
      } catch (e) {
        console.error('❌ 解析收藏失败:', e);
      }
    } else {
      console.log('ℹ️ 没有找到已保存的收藏');
    }
    // 加载完成
    setIsLoading(false);
  }, []);

  // 保存收藏到本地存储
  useEffect(() => {
    console.log('📤 保存收藏到localStorage:', favorites);
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    // 验证是否保存成功
    const verify = localStorage.getItem(FAVORITES_STORAGE_KEY);
    console.log('✅ 验证保存结果:', verify);
  }, [favorites]);

  // 切换收藏状态
  const toggleFavorite = (functionId: string) => {
    setFavorites(prev => 
      prev.includes(functionId) 
        ? prev.filter(id => id !== functionId)
        : [...prev, functionId]
    );
  };

  const filteredFunctions = excelFunctions.filter(func => {
    const matchesSearch = func.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         func.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    // 在加载完成前，如果是收藏分类，暂时显示空，避免闪烁
    if (isLoading && selectedCategory === 'favorites') {
      return false;
    }
    
    const matchesCategory = selectedCategory === 'all' 
      ? true 
      : selectedCategory === 'favorites'
        ? favorites.includes(func.id)
        : func.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="app">
      <Header 
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        favoritesCount={favorites.length}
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
