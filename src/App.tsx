import { useState, useMemo } from 'react';
import Header from './components/Header';
import FunctionList from './components/FunctionList';
import FunctionDetail from './components/FunctionDetail';
import ProgressPanel from './components/ProgressPanel';
import LearningRecommendation from './components/LearningRecommendation';
import { excelFunctions } from './data/functions';
import { ExcelFunction } from './types';
import { useLearningProgress } from './hooks/useLearningProgress';
import './App.css';

function App() {
  const [selectedFunction, setSelectedFunction] = useState<ExcelFunction | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const {
    getStatus,
    setStatus,
    getNotes,
    addNote,
    updateNote,
    deleteNote,
    getOverallProgress,
    getRecommendation,
    exportData,
    importData,
    resetProgress
  } = useLearningProgress();

  const filteredFunctions = excelFunctions.filter(func => {
    const matchesSearch = func.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         func.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || func.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const overallProgress = useMemo(() => getOverallProgress(), [getOverallProgress]);

  const recommendedFunctionId = getRecommendation();
  const recommendedFunction = recommendedFunctionId 
    ? excelFunctions.find(f => f.id === recommendedFunctionId) || null
    : null;

  return (
    <div className="app">
      <Header 
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />
      <main className="main-content">
        <div className="sidebar">
          <ProgressPanel
            overallProgress={overallProgress}
            onExport={exportData}
            onImport={importData}
            onReset={resetProgress}
          />
          <LearningRecommendation
            recommendedFunction={recommendedFunction}
            onSelectFunction={setSelectedFunction}
          />
        </div>
        <div className="content-wrapper">
          <FunctionList
            functions={filteredFunctions}
            selectedFunction={selectedFunction}
            onSelectFunction={setSelectedFunction}
            getStatus={getStatus}
          />
          <FunctionDetail
            function={selectedFunction}
            onClose={() => setSelectedFunction(null)}
            getStatus={getStatus}
            setStatus={setStatus}
            getNotes={getNotes}
            addNote={addNote}
            updateNote={updateNote}
            deleteNote={deleteNote}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
