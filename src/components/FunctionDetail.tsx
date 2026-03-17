import { X, Copy, Check, BookOpen, BookmarkCheck, Clock } from 'lucide-react';
import { useState, useEffect } from 'react';
import { ExcelFunction, LearningStatus } from '../types';
import { getFunctionLearningData, updateFunctionStatus, updateFunctionNotes } from '../utils/learningStorage';
import InteractiveDemo from './InteractiveDemo';
import './FunctionDetail.css';

interface FunctionDetailProps {
  function: ExcelFunction | null;
  onClose: () => void;
}

export default function FunctionDetail({ function: func, onClose }: FunctionDetailProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [currentStatus, setCurrentStatus] = useState<LearningStatus>('not_started');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (func) {
      const learningData = getFunctionLearningData(func.id);
      setCurrentStatus(learningData.status);
      setNotes(learningData.notes);
    }
  }, [func]);

  const handleStatusChange = (newStatus: LearningStatus) => {
    if (func) {
      updateFunctionStatus(func.id, newStatus);
      setCurrentStatus(newStatus);
    }
  };

  if (!func) {
    return (
      <div className="function-detail empty">
        <div className="empty-state">
          <h2>👈 选择一个函数开始学习</h2>
          <p>从左侧列表中选择一个Excel函数，查看详细的语法、参数说明和示例</p>
        </div>
      </div>
    );
  }

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="function-detail">
      <div className="detail-header">
        <div>
          <h1 className="detail-title">{func.name}</h1>
          <span className="detail-category">{func.category}</span>
        </div>
        <button className="close-btn" onClick={onClose}>
          <X size={20} />
        </button>
      </div>

      <div className="detail-section">
        <h2>📖 函数说明</h2>
        <p className="detail-description">{func.description}</p>
      </div>

      <div className="detail-section">
        <h2>🎯 学习进度</h2>
        <div className="learning-status-selector">
          <button
            className={`status-btn ${currentStatus === 'not_started' ? 'active' : ''}`}
            onClick={() => handleStatusChange('not_started')}
            title="未学习"
          >
            <Clock size={16} />
            <span>未学习</span>
          </button>
          <button
            className={`status-btn ${currentStatus === 'in_progress' ? 'active' : ''}`}
            onClick={() => handleStatusChange('in_progress')}
            title="学习中"
          >
            <BookOpen size={16} />
            <span>学习中</span>
          </button>
          <button
            className={`status-btn ${currentStatus === 'mastered' ? 'active' : ''}`}
            onClick={() => handleStatusChange('mastered')}
            title="已掌握"
          >
            <BookmarkCheck size={16} />
            <span>已掌握</span>
          </button>
        </div>
      </div>

      <div className="detail-section">
        <h2>📝 语法</h2>
        <div className="syntax-box">
          <code className="syntax-code">{func.syntax}</code>
          <button
            className="copy-btn"
            onClick={() => copyToClipboard(func.syntax, -1)}
            title="复制语法"
          >
            {copiedIndex === -1 ? <Check size={16} /> : <Copy size={16} />}
          </button>
        </div>
      </div>

      <div className="detail-section">
        <h2>🔧 参数说明</h2>
        <div className="parameters-list">
          {func.parameters.map((param, index) => (
            <div key={index} className="parameter-item">
              <div className="parameter-header">
                <code className="parameter-name">{param.name}</code>
                <span className={`parameter-type ${param.required ? 'required' : 'optional'}`}>
                  {param.type}
                </span>
              </div>
              <p className="parameter-description">{param.description}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="detail-section">
        <h2>💡 示例演示</h2>
        <div className="examples-list">
          {func.examples.map((example, index) => (
            <div key={index} className="example-item">
              <div className="example-header">
                <h3 className="example-title">{example.description}</h3>
                <button
                  className="copy-btn small"
                  onClick={() => copyToClipboard(example.formula, index)}
                  title="复制公式"
                >
                  {copiedIndex === index ? <Check size={14} /> : <Copy size={14} />}
                </button>
              </div>
              <div className="example-formula">
                <code>{example.formula}</code>
              </div>
              <div className="example-result">
                <span className="result-label">结果：</span>
                <span className="result-value">{example.result}</span>
              </div>
              <p className="example-explanation">{example.explanation}</p>
            </div>
          ))}
        </div>
      </div>

      {func.tips && func.tips.length > 0 && (
        <div className="detail-section">
          <h2>💡 使用技巧</h2>
          <ul className="tips-list">
            {func.tips.map((tip, index) => (
              <li key={index} className="tip-item">{tip}</li>
            ))}
          </ul>
        </div>
      )}

      <InteractiveDemo func={func} />

      <div className="detail-section">
        <h2>📓 学习笔记</h2>
        <div className="notes-section">
          <textarea
            className="notes-textarea"
            placeholder="记录你的学习心得、使用技巧、常见错误、实际应用案例等..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <div className="notes-actions">
            <button
              className="notes-clear-btn"
              onClick={() => {
                setNotes('');
                if (func) updateFunctionNotes(func.id, '');
              }}
            >
              清空笔记
            </button>
            <button
              className="notes-save-btn"
              onClick={() => {
                if (func) updateFunctionNotes(func.id, notes);
              }}
            >
              保存笔记
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
