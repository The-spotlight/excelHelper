import { useState } from 'react';
import { Download, Upload, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import { OverallProgress } from '../types';
import './ProgressPanel.css';

interface ProgressPanelProps {
  overallProgress: OverallProgress;
  onExport: () => string;
  onImport: (data: string) => boolean;
  onReset: () => void;
}

export default function ProgressPanel({ 
  overallProgress, 
  onExport, 
  onImport, 
  onReset 
}: ProgressPanelProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');

  const handleExport = () => {
    const data = onExport();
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
    if (!importText.trim()) {
      setImportError('请粘贴导入数据');
      return;
    }
    
    const success = onImport(importText);
    if (success) {
      setShowImportModal(false);
      setImportText('');
      setImportError('');
    } else {
      setImportError('导入失败，请检查数据格式是否正确');
    }
  };

  const handleReset = () => {
    if (window.confirm('确定要重置所有学习进度吗？此操作不可撤销。')) {
      onReset();
    }
  };

  const { total, mastered, learning, unlearned, percentage, categoryProgress } = overallProgress;

  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="progress-panel">
      <div className="progress-header" onClick={() => setIsExpanded(!isExpanded)}>
        <h2>📊 学习进度</h2>
        {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </div>

      {isExpanded && (
        <div className="progress-content">
          <div className="progress-overview">
            <div className="progress-ring-container">
              <svg className="progress-ring" width="120" height="120">
                <circle
                  className="progress-ring-bg"
                  cx="60"
                  cy="60"
                  r="45"
                  fill="none"
                  stroke="#e5e7eb"
                  strokeWidth="10"
                />
                <circle
                  className="progress-ring-fill"
                  cx="60"
                  cy="60"
                  r="45"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  transform="rotate(-90 60 60)"
                />
              </svg>
              <div className="progress-ring-text">
                <span className="progress-percentage">{percentage}%</span>
                <span className="progress-label">完成度</span>
              </div>
            </div>

            <div className="progress-stats">
              <div className="stat-item">
                <span className="stat-value">{total}</span>
                <span className="stat-label">总函数</span>
              </div>
              <div className="stat-item mastered">
                <span className="stat-value">{mastered}</span>
                <span className="stat-label">已掌握</span>
              </div>
              <div className="stat-item learning">
                <span className="stat-value">{learning}</span>
                <span className="stat-label">学习中</span>
              </div>
              <div className="stat-item unlearned">
                <span className="stat-value">{unlearned}</span>
                <span className="stat-label">未学习</span>
              </div>
            </div>
          </div>

          <div className="category-progress">
            <h3>分类进度</h3>
            {categoryProgress.map(cat => (
              <div key={cat.categoryId} className="category-item">
                <div className="category-info">
                  <span className="category-name">{cat.categoryName}</span>
                  <span className="category-count">
                    {cat.learned}/{cat.total}
                  </span>
                </div>
                <div className="category-bar">
                  <div 
                    className="category-bar-fill"
                    style={{ width: `${cat.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="progress-actions">
            <button className="action-btn export" onClick={handleExport}>
              <Download size={16} />
              导出进度
            </button>
            <button className="action-btn import" onClick={() => setShowImportModal(true)}>
              <Upload size={16} />
              导入进度
            </button>
            <button className="action-btn reset" onClick={handleReset}>
              <RotateCcw size={16} />
              重置
            </button>
          </div>
        </div>
      )}

      {showImportModal && (
        <div className="modal-overlay" onClick={() => setShowImportModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>导入学习进度</h3>
            <p>请粘贴之前导出的JSON数据：</p>
            <textarea
              value={importText}
              onChange={e => setImportText(e.target.value)}
              placeholder='{"version":"1.0","progress":{...}}'
              rows={10}
            />
            {importError && <p className="import-error">{importError}</p>}
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => {
                setShowImportModal(false);
                setImportText('');
                setImportError('');
              }}>
                取消
              </button>
              <button className="btn-confirm" onClick={handleImport}>
                确认导入
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
