import { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import FunctionList from './components/FunctionList';
import FunctionDetail from './components/FunctionDetail';
import { excelFunctions } from './data/functions';
import { ExcelFunction } from './types';
import { useHistory } from './hooks/useHistory';
import './App.css';

function App() {
  const [selectedFunction, setSelectedFunction] = useState<ExcelFunction | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  // 使用自定义Hook管理历史记录
  const historyHook = useHistory();

  // 当选择函数时，添加到历史记录
  useEffect(() => {
    if (selectedFunction) {
      historyHook.addRecord(
        selectedFunction.id, 
        selectedFunction.name, 
        selectedFunction.category
      );
    }
  }, [selectedFunction, historyHook.addRecord]);

  // 处理从历史记录跳转
  const handleHistorySelect = useCallback((functionId: string) => {
    const func = excelFunctions.find(f => f.id === functionId);
    if (func) {
      setSelectedFunction(func);
      historyHook.closePanel();
    }
  }, [historyHook.closePanel]);

  const filteredFunctions = excelFunctions.filter(func => {
    const matchesSearch = func.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         func.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || func.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="app">
      <Header 
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        showHistoryPanel={historyHook.isPanelOpen}
        onToggleHistory={historyHook.togglePanel}
        history={historyHook.history}
        onHistorySelect={handleHistorySelect}
        onDeleteHistory={historyHook.deleteRecord}
        onClearHistory={historyHook.clearAll}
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
    </div>
  );
}

export default App;
