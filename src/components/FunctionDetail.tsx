import { X, Copy, Check, BookOpen, CheckCircle, Circle, Edit3, Trash2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { ExcelFunction, LearningStatus } from '../types';
import InteractiveDemo from './InteractiveDemo';
import { learningManager } from '../utils/learningProgress';
import './FunctionDetail.css';

interface FunctionDetailProps {
  function: ExcelFunction | null;
  onClose: () => void;
  onProgressUpdate?: () => void;
}

export default function FunctionDetail({ function: func, onClose, onProgressUpdate }: FunctionDetailProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [status, setStatus] = useState<LearningStatus>('not-started');
  const [notes, setNotes] = useState('');
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [editedNotes, setEditedNotes] = useState('');

  useEffect(() => {
    if (func) {
      const progress = learningManager.getProgress(func.id);
      setStatus(progress.status);
      setNotes(progress.notes);
      setEditedNotes(progress.notes);
    }
  }, [func]);

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleStatusChange = (newStatus: LearningStatus) => {
    if (!func) return;
    learningManager.updateStatus(func.id, newStatus);
    setStatus(newStatus);
    onProgressUpdate?.();
  };

  const handleSaveNotes = () => {
    if (!func) return;
    learningManager.updateNotes(func.id, editedNotes);
    setNotes(editedNotes);
    setIsEditingNotes(false);
    onProgressUpdate?.();
  };

  const handleCancelEditNotes = () => {
    setEditedNotes(notes);
    setIsEditingNotes(false);
  };

  const handleDeleteNotes = () => {
    if (!func) return;
    if (confirm('确定要删除这条笔记吗？')) {
      learningManager.updateNotes(func.id, '');
      setNotes('');
      setEditedNotes('');
      onProgressUpdate?.();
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

      <div className="learning-status-section">
        <h3>📚 学习状态</h3>
        <div className="status-buttons">
          <button
            className={`status-btn ${status === 'not-started' ? 'active' : ''}`}
            onClick={() => handleStatusChange('not-started')}
            style={{ '--status-color': '#9ca3af' } as React.CSSProperties}
          >
            <Circle size={16} />
            <span>未学习</span>
          </button>
          <button
            className={`status-btn ${status === 'learning' ? 'active' : ''}`}
            onClick={() => handleStatusChange('learning')}
            style={{ '--status-color': '#f59e0b' } as React.CSSProperties}
          >
            <BookOpen size={16} />
            <span>学习中</span>
          </button>
          <button
            className={`status-btn ${status === 'mastered' ? 'active' : ''}`}
            onClick={() => handleStatusChange('mastered')}
            style={{ '--status-color': '#10b981' } as React.CSSProperties}
          >
            <CheckCircle size={16} />
            <span>已掌握</span>
          </button>
        </div>
      </div>

      <div className="detail-section">
        <h2>📖 函数说明</h2>
        <p className="detail-description">{func.description}</p>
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

      <div className="detail-section notes-section">
        <div className="notes-header">
          <h2>📝 学习笔记</h2>
          {!isEditingNotes && (
            <div className="notes-actions">
              {notes && (
                <button
                  className="notes-action-btn delete"
                  onClick={handleDeleteNotes}
                  title="删除笔记"
                >
                  <Trash2 size={14} />
                </button>
              )}
              <button
                className="notes-action-btn"
                onClick={() => setIsEditingNotes(true)}
                title={notes ? '编辑笔记' : '添加笔记'}
              >
                <Edit3 size={14} />
                <span>{notes ? '编辑' : '添加'}</span>
              </button>
            </div>
          )}
        </div>

        {isEditingNotes ? (
          <div className="notes-editor">
            <textarea
              value={editedNotes}
              onChange={(e) => setEditedNotes(e.target.value)}
              placeholder="记录你的学习心得、使用技巧、常见错误..."
              rows={4}
              autoFocus
            />
            <div className="notes-editor-actions">
              <button className="btn-secondary" onClick={handleCancelEditNotes}>
                取消
              </button>
              <button className="btn-primary" onClick={handleSaveNotes}>
                保存
              </button>
            </div>
          </div>
        ) : notes ? (
          <div className="notes-content">
            <p>{notes}</p>
          </div>
        ) : (
          <div className="notes-empty">
            <p>还没有笔记，点击右上角添加笔记</p>
          </div>
        )}
      </div>

      <InteractiveDemo func={func} />
    </div>
  );
}
