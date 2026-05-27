import { X, Copy, Check, Heart, Tag } from 'lucide-react';
import { useState, KeyboardEvent } from 'react';
import { ExcelFunction } from '../types';
import InteractiveDemo from './InteractiveDemo';
import './FunctionDetail.css';

interface FunctionDetailProps {
  function: ExcelFunction | null;
  onClose: () => void;
  favorites: Set<string>;
  onToggleFavorite: (id: string) => void;
  tags: Record<string, string[]>;
  onAddTag: (funcId: string, tag: string) => void;
  onRemoveTag: (funcId: string, tag: string) => void;
}

export default function FunctionDetail({ function: func, onClose, favorites, onToggleFavorite, tags, onAddTag, onRemoveTag }: FunctionDetailProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [newTag, setNewTag] = useState('');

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

  const handleTagInput = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && newTag.trim()) {
      onAddTag(func.id, newTag.trim());
      setNewTag('');
    }
  };

  const funcTags = tags[func.id] || [];

  return (
    <div className="function-detail">
      <div className="detail-header">
        <div>
          <h1 className="detail-title">{func.name}</h1>
          <span className="detail-category">{func.category}</span>
        </div>
        <div className="detail-actions">
          <button
            className="favorite-btn"
            onClick={() => onToggleFavorite(func.id)}
            title={favorites.has(func.id) ? '取消收藏' : '添加收藏'}
          >
            <Heart
              size={20}
              fill={favorites.has(func.id) ? 'currentColor' : 'none'}
            />
          </button>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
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

      <InteractiveDemo func={func} />

      <div className="detail-section tag-editor">
        <h2><Tag size={20} /> 自定义标签</h2>
        <div className="tag-input-wrapper">
          <input
            type="text"
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            onKeyPress={handleTagInput}
            placeholder="输入标签名，按回车添加"
            className="tag-input"
          />
        </div>
        {funcTags.length > 0 && (
          <div className="detail-tags">
            {funcTags.map(tag => (
              <span key={tag} className="detail-tag">
                {tag}
                <button
                  className="tag-remove-btn"
                  onClick={() => onRemoveTag(func.id, tag)}
                >
                  <X size={14} />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
