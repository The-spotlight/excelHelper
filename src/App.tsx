import { useState, useCallback } from 'react';
import Header from './components/Header';
import FunctionList from './components/FunctionList';
import FunctionDetail from './components/FunctionDetail';
import ProgressPanel from './components/ProgressPanel';
import { excelFunctions } from './data/functions';
import { ExcelFunction } from './types';
import './App.css';

function App() {
  const [selectedFunction, setSelectedFunction] = useState<ExcelFunction | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [progressUpdateTrigger, setProgressUpdateTrigger] = useState(0);

  const filteredFunctions = excelFunctions.filter(func => {
    const matchesSearch = func.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         func.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || func.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleProgressUpdate = useCallback(() => {
    setProgressUpdateTrigger(prev => prev + 1);
  }, []);

  const handleSelectFunctionFromRecommendation = (funcId: string) => {
    const func = excelFunctions.find(f => f.id === funcId);
    if (func) {
      setSelectedFunction(func);
      setSelectedCategory('all');
      setSearchQuery('');
    }
  };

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
          <div className="left-panel">
            <ProgressPanel
              key={progressUpdateTrigger}
              onSelectFunction={handleSelectFunctionFromRecommendation}
            />
            <FunctionList
              functions={filteredFunctions}
              selectedFunction={selectedFunction}
              onSelectFunction={setSelectedFunction}
              onProgressUpdate={handleProgressUpdate}
            />
          </div>
          <FunctionDetail
            function={selectedFunction}
            onClose={() => setSelectedFunction(null)}
            onProgressUpdate={handleProgressUpdate}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
