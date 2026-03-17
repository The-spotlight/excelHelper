import { useEffect, useState, useCallback } from 'react';
import { Download, Upload, Trash2, Lightbulb } from 'lucide-react';
import { ExcelFunction } from '../types';
import { excelFunctions, categories } from '../data/functions';
import { 
  getLearningProgress, 
  exportLearningData, 
  importLearningData, 
  clearAllLearningData,
  LEARNING_DATA_UPDATED_EVENT
} from '../utils/learningStorage';
import './ProgressPanel.css';

interface CategoryProgress {
  category: string;
  total: number;
  learned: number;
  percentage: number;
}

interface ProgressPanelProps {
  onSelectFunction?: (func: ExcelFunction) => void;
}

export default function ProgressPanel({ onSelectFunction }: ProgressPanelProps) {
  const [totalFunctions, setTotalFunctions] = useState(0);
  const [learnedFunctions, setLearnedFunctions] = useState(0);
  const [categoryProgress, setCategoryProgress] = useState<CategoryProgress[]>([]);
  const [recommendedFunction, setRecommendedFunction] = useState<ExcelFunction | null>(null);

  const findRecommendedFunction = useCallback((): ExcelFunction | null => {
    const progress = getLearningProgress();
    
    const inProgressFuncs = excelFunctions.filter(f => {
      const data = progress[f.id];
      return data && data.status === 'in_progress';
    });

    if (inProgressFuncs.length > 0) {
      return inProgressFuncs[0];
    }

    const notStarted = excelFunctions.filter(f => {
      const data = progress[f.id];
      return !data || data.status === 'not_started';
    });

    if (notStarted.length === 0) return null;

    const categoryCounts: Record<string, number> = {};
    excelFunctions.forEach(f => {
      if (notStarted.includes(f)) {
        categoryCounts[f.category] = (categoryCounts[f.category] || 0) + 1;
      }
    });

    const mostCommonCategory = Object.entries(categoryCounts)
      .sort((a, b) => b[1] - a[1])[0]?.[0];

    if (mostCommonCategory) {
      const sameCategory = notStarted.find(f => f.category === mostCommonCategory);
      if (sameCategory) return sameCategory;
    }

    return notStarted[0];
  }, []);

  const calculateProgress = useCallback(() => {
    const progress = getLearningProgress();
    const total = excelFunctions.length;
    
    const learned = excelFunctions.filter(func => {
      const data = progress[func.id];
      return data && data.status !== 'not_started';
    }).length;

    setTotalFunctions(total);
    setLearnedFunctions(learned);

    const catProgress = categories
      .filter(cat => cat.id !== 'all')
      .map(cat => {
        const categoryFuncs = excelFunctions.filter(f => f.category === cat.id);
        const categoryLearned = categoryFuncs.filter(f => {
          const data = progress[f.id];
          return data && data.status !== 'not_started';
        }).length;
        
        return {
          category: cat.id,
          total: categoryFuncs.length,
          learned: categoryLearned,
          percentage: categoryFuncs.length > 0 
            ? Math.round((categoryLearned / categoryFuncs.length) * 100) 
            : 0
        };
      });

    setCategoryProgress(catProgress);

    const recommended = findRecommendedFunction();
    setRecommendedFunction(recommended);
  }, [findRecommendedFunction]);

  useEffect(() => {
    calculateProgress();
    
    const handleDataUpdate = () => {
      calculateProgress();
    };
    
    window.addEventListener(LEARNING_DATA_UPDATED_EVENT, handleDataUpdate);
    return () => window.removeEventListener(LEARNING_DATA_UPDATED_EVENT, handleDataUpdate);
  }, [calculateProgress]);

  const handleExport = () => {
    const data = exportLearningData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `excel-learning-progress-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const content = e.target?.result as string;
          if (importLearningData(content)) {
            calculateProgress();
            alert('学习数据导入成功！');
          } else {
            alert('导入失败，请检查文件格式是否正确');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const handleClear = () => {
    if (confirm('确定要清除所有学习数据吗？此操作不可撤销！')) {
      clearAllLearningData();
      calculateProgress();
    }
  };

  const percentage = totalFunctions > 0 
    ? Math.round((learnedFunctions / totalFunctions) * 100) 
    : 0;

  return (
    <div className="progress-panel">
      <div className="progress-header">
        <h2>📈 学习进度</h2>
      </div>

      <div className="progress-stats">
        <div className="progress-main">
          <div 
            className="progress-circle" 
            style={{ '--progress': `${percentage * 3.6}deg` } as React.CSSProperties}
          >
            <span className="progress-text">{percentage}%</span>
          </div>
          <div className="progress-info">
            <div className="progress-count">{learnedFunctions} / {totalFunctions}</div>
            <div className="progress-label">已学习函数</div>
          </div>
        </div>

        {recommendedFunction && (
          <div className="recommendation-card">
            <h3><Lightbulb size={16} /> 学习推荐</h3>
            <p>
              推荐学习 <span 
                className="recommendation-name" 
                onClick={() => onSelectFunction && onSelectFunction(recommendedFunction)}
                style={{ cursor: 'pointer' }}
              >
                {recommendedFunction.name}
              </span>
            </p>
          </div>
        )}
      </div>

      <div className="category-progress">
        {categoryProgress.map(item => (
          <div key={item.category} className="category-progress-item">
            <div className="category-name">{item.category}</div>
            <div className="category-progress-bar">
              <div 
                className="category-progress-fill" 
                style={{ width: `${item.percentage}%` }}
              />
            </div>
            <div className="category-progress-text">
              {item.learned}/{item.total} ({item.percentage}%)
            </div>
          </div>
        ))}
      </div>

      <div className="data-actions">
        <button className="data-action-btn" onClick={handleExport}>
          <Download size={14} /> 导出数据
        </button>
        <button className="data-action-btn" onClick={handleImport}>
          <Upload size={14} /> 导入数据
        </button>
        <button className="data-action-btn" onClick={handleClear} style={{ color: '#ef4444' }}>
          <Trash2 size={14} /> 清除数据
        </button>
      </div>
    </div>
  );
}
