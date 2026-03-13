import { useState, useEffect } from 'react';
import Header from './components/Header';
import FunctionList from './components/FunctionList';
import FunctionDetail from './components/FunctionDetail';
import HistoryPanel from './components/HistoryPanel';
import { excelFunctions } from './data/functions';
import { ExcelFunction, HistoryItem } from './types';
import { getHistory, addToHistory, removeFromHistory, clearHistory } from './utils/historyUtils';
import './App.css';

function App() {
  const [selectedFunction, setSelectedFunction] = useState<ExcelFunction | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  useEffect(() => {
    if (selectedFunction) {
      const newHistory = addToHistory({
        functionId: selectedFunction.id,
        functionName: selectedFunction.name,
        category: selectedFunction.category
      });
      setHistory(newHistory);
    }
  }, [selectedFunction]);

  const filteredFunctions = excelFunctions.filter(func => {
    const matchesSearch = func.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         func.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || func.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSelectFromHistory = (functionId: string) => {
    const func = excelFunctions.find(f => f.id === functionId);
    if (func) {
      setSelectedFunction(func);
    }
  };

  const handleRemoveHistoryItem = (functionId: string) => {
    const newHistory = removeFromHistory(functionId);
    setHistory(newHistory);
  };

  const handleClearHistory = () => {
    clearHistory();
    setHistory([]);
  };

  return (
    <div className="app">
      <Header 
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        onOpenHistory={() => setIsHistoryOpen(true)}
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
      <HistoryPanel
        history={history}
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onSelectFunction={handleSelectFromHistory}
        onRemoveItem={handleRemoveHistoryItem}
        onClearAll={handleClearHistory}
      />
    </div>
  );
}

export default App;
