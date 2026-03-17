import { useState, useEffect } from 'react';
import { TrendingUp, BookOpen, CheckCircle, Circle, Download, Upload, RotateCcw, Sparkles } from 'lucide-react';
import { OverallProgress, RecommendedFunction } from '../types';
import { learningManager } from '../utils/learningProgress';
import './ProgressPanel.css';

interface ProgressPanelProps {
  onSelectFunction: (funcId: string) => void;
}

export default function ProgressPanel({ onSelectFunction }: ProgressPanelProps) {
  const [progress, setProgress] = useState<OverallProgress | null>(null);
  const [recommendation, setRecommendation] = useState<RecommendedFunction | null>(null);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [importData, setImportData] = useState('');
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState(false);

  useEffect(() => {
    refreshProgress();
  }, []);

  const refreshProgress = () => {
    setProgress(learningManager.getOverallProgress());
    setRecommendation(learningManager.getRecommendedFunction());
  };

  const handleExport = () => {
    const data = learningManager.exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `excel-learning-progress-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    setImportError('');
    setImportSuccess(false);
    if (!importData.trim()) {
      setImportError('请输入导入数据');
      return;
    }
    const success = learningManager.importData(importData);
    if (success) {
      setImportSuccess(true);
      setImportData('');
      refreshProgress();
      setTimeout(() => {
        setShowImportDialog(false);
        setImportSuccess(false);
      }, 1500);
    } else {
      setImportError('导入失败，请检查数据格式');
    }
  };

  const handleReset = () => {
    if (confirm('确定要重置所有学习进度吗？此操作不可恢复。')) {
      learningManager.resetProgress();
      refreshProgress();
    }
  };

  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = progress ? circumference - (progress.percentage / 100) * circumference : circumference;

  if (!progress) return null;

  return (
    <div className="progress-panel">
      <div className="progress-header">
        <h2 className="progress-title">
          <TrendingUp size={20} />
          学习进度
        </h2>
        <div className="progress-actions">
          <button className="action-btn" onClick={handleExport} title="导出进度">
            <Download size={16} />
          </button>
          <button className="action-btn" onClick={() => setShowImportDialog(true)} title="导入进度">
            <Upload size={16} />
          </button>
          <button className="action-btn danger" onClick={handleReset} title="重置进度">
            <RotateCcw size={16} />
          </button>
        </div>
      </div>

      <div className="progress-overview">
        <div className="progress-ring-container">
          <svg className="progress-ring" viewBox="0 0 100 100">
            <circle
              className="progress-ring-bg"
              cx="50"
              cy="50"
              r="45"
            />
            <circle
              className="progress-ring-fill"
              cx="50"
              cy="50"
              r="45"
              style={{
                strokeDasharray: circumference,
                strokeDashoffset: strokeDashoffset
              }}
            />
          </svg>
          <div className="progress-ring-text">
            <span className="progress-percentage">{progress.percentage}%</span>
            <span className="progress-label">已完成</span>
          </div>
        </div>

        <div className="progress-stats">
          <div className="stat-item">
            <div className="stat-icon mastered">
              <CheckCircle size={16} />
            </div>
            <div className="stat-info">
              <span className="stat-value">{progress.mastered}</span>
              <span className="stat-label">已掌握</span>
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-icon learning">
              <BookOpen size={16} />
            </div>
            <div className="stat-info">
              <span className="stat-value">{progress.learning}</span>
              <span className="stat-label">学习中</span>
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-icon not-started">
              <Circle size={16} />
            </div>
            <div className="stat-info">
              <span className="stat-value">{progress.notStarted}</span>
              <span className="stat-label">未学习</span>
            </div>
          </div>
        </div>
      </div>

      <div className="category-progress">
        <h3>分类进度</h3>
        <div className="category-bars">
          {progress.categoryProgress.map(cat => (
            <div key={cat.categoryId} className="category-bar-item">
              <div className="category-bar-header">
                <span className="category-bar-name">{cat.categoryName}</span>
                <span className="category-bar-percentage">{cat.percentage}%</span>
              </div>
              <div className="category-bar-track">
                <div
                  className="category-bar-fill"
                  style={{ width: `${cat.percentage}%` }}
                />
              </div>
              <div className="category-bar-stats">
                <span>{cat.mastered}/{cat.total} 已掌握</span>
                {cat.learning > 0 && <span>• {cat.learning} 学习中</span>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {recommendation && (
        <div className="recommendation">
          <h3>
            <Sparkles size={16} />
            学习推荐
          </h3>
          <div
            className="recommendation-card"
            onClick={() => onSelectFunction(recommendation.func.id)}
          >
            <div className="recommendation-function">
              <span className="recommendation-name">{recommendation.func.name}</span>
              <span className="recommendation-category">{recommendation.func.category}</span>
            </div>
            <p className="recommendation-reason">{recommendation.reason}</p>
          </div>
        </div>
      )}

      {showImportDialog && (
        <div className="import-dialog-overlay" onClick={() => setShowImportDialog(false)}>
          <div className="import-dialog" onClick={e => e.stopPropagation()}>
            <h3>导入学习进度</h3>
            <p>请将之前导出的JSON数据粘贴到下方：</p>
            <textarea
              value={importData}
              onChange={(e) => setImportData(e.target.value)}
              placeholder="粘贴JSON数据..."
              rows={6}
            />
            {importError && <div className="import-error">{importError}</div>}
            {importSuccess && <div className="import-success">导入成功！</div>}
            <div className="import-actions">
              <button className="btn-secondary" onClick={() => setShowImportDialog(false)}>
                取消
              </button>
              <button className="btn-primary" onClick={handleImport}>
                导入
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
