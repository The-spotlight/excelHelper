import { X, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { ExcelFunction } from '../types';
import './ComparePanel.css';

interface ComparePanelProps {
  funcA: ExcelFunction;
  funcB: ExcelFunction;
  onClose: () => void;
}

export default function ComparePanel({ funcA, funcB, onClose }: ComparePanelProps) {
  const [copiedIndex, setCopiedIndex] = useState<string | null>(null);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(key);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const maxParams = Math.max(funcA.parameters.length, funcB.parameters.length);
  const maxExamples = Math.max(funcA.examples.length, funcB.examples.length);

  return (
    <div className="compare-overlay" onClick={onClose}>
      <div className="compare-panel" onClick={e => e.stopPropagation()}>
        <div className="compare-header">
          <h2>📊 函数对比</h2>
          <button className="compare-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="compare-body">
          {/* 基本信息 */}
          <div className="compare-section">
            <div className="compare-col-header">{funcA.name}</div>
            <div className="compare-col-header">{funcB.name}</div>
          </div>

          {/* 函数说明 */}
          <div className="compare-section">
            <h3 className="compare-section-title">函数说明</h3>
            <div className="compare-row">
              <div className="compare-cell">
                <p>{funcA.description}</p>
              </div>
              <div className="compare-cell">
                <p>{funcB.description}</p>
              </div>
            </div>
          </div>

          {/* 语法 */}
          <div className="compare-section">
            <h3 className="compare-section-title">语法</h3>
            <div className="compare-row">
              <div className="compare-cell">
                <div className="syntax-box">
                  <code>{funcA.syntax}</code>
                  <button
                    className="copy-btn"
                    onClick={() => copyToClipboard(funcA.syntax, 'syntax-a')}
                    title="复制"
                  >
                    {copiedIndex === 'syntax-a' ? <Check size={14} /> : <Copy size={14} />}
                  </button>
                </div>
              </div>
              <div className="compare-cell">
                <div className="syntax-box">
                  <code>{funcB.syntax}</code>
                  <button
                    className="copy-btn"
                    onClick={() => copyToClipboard(funcB.syntax, 'syntax-b')}
                    title="复制"
                  >
                    {copiedIndex === 'syntax-b' ? <Check size={14} /> : <Copy size={14} />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 参数对比 */}
          <div className="compare-section">
            <h3 className="compare-section-title">参数说明</h3>
            {Array.from({ length: maxParams }).map((_, i) => (
              <div className="compare-row param-row" key={i}>
                <div className="compare-cell">
                  {funcA.parameters[i] && (
                    <div className="param-card">
                      <div className="param-head">
                        <code className="param-name">{funcA.parameters[i].name}</code>
                        <span className={`param-badge ${funcA.parameters[i].required ? 'required' : 'optional'}`}>
                          {funcA.parameters[i].type}
                        </span>
                      </div>
                      <p className="param-desc">{funcA.parameters[i].description}</p>
                    </div>
                  )}
                </div>
                <div className="compare-cell">
                  {funcB.parameters[i] && (
                    <div className="param-card">
                      <div className="param-head">
                        <code className="param-name">{funcB.parameters[i].name}</code>
                        <span className={`param-badge ${funcB.parameters[i].required ? 'required' : 'optional'}`}>
                          {funcB.parameters[i].type}
                        </span>
                      </div>
                      <p className="param-desc">{funcB.parameters[i].description}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* 返回值对比 */}
          <div className="compare-section">
            <h3 className="compare-section-title">返回值</h3>
            <div className="compare-row">
              <div className="compare-cell">
                {funcA.returns ? (
                  <div className="returns-card">
                    <span className="returns-type">{funcA.returns.type}</span>
                    <p className="returns-desc">{funcA.returns.description}</p>
                  </div>
                ) : (
                  <p className="returns-empty">暂无数据</p>
                )}
              </div>
              <div className="compare-cell">
                {funcB.returns ? (
                  <div className="returns-card">
                    <span className="returns-type">{funcB.returns.type}</span>
                    <p className="returns-desc">{funcB.returns.description}</p>
                  </div>
                ) : (
                  <p className="returns-empty">暂无数据</p>
                )}
              </div>
            </div>
          </div>

          {/* 示例对比 */}
          <div className="compare-section">
            <h3 className="compare-section-title">示例演示</h3>
            {Array.from({ length: maxExamples }).map((_, i) => (
              <div className="compare-row example-row" key={i}>
                <div className="compare-cell">
                  {funcA.examples[i] && (
                    <div className="example-card">
                      <h4>{funcA.examples[i].description}</h4>
                      <div className="formula-box">
                        <code>{funcA.examples[i].formula}</code>
                        <button
                          className="copy-btn small"
                          onClick={() => copyToClipboard(funcA.examples[i].formula, `ex-a-${i}`)}
                          title="复制"
                        >
                          {copiedIndex === `ex-a-${i}` ? <Check size={12} /> : <Copy size={12} />}
                        </button>
                      </div>
                      <div className="result-line">
                        <span className="result-label">结果：</span>
                        <span className="result-value">{funcA.examples[i].result}</span>
                      </div>
                      <p className="explanation">{funcA.examples[i].explanation}</p>
                    </div>
                  )}
                </div>
                <div className="compare-cell">
                  {funcB.examples[i] && (
                    <div className="example-card">
                      <h4>{funcB.examples[i].description}</h4>
                      <div className="formula-box">
                        <code>{funcB.examples[i].formula}</code>
                        <button
                          className="copy-btn small"
                          onClick={() => copyToClipboard(funcB.examples[i].formula, `ex-b-${i}`)}
                          title="复制"
                        >
                          {copiedIndex === `ex-b-${i}` ? <Check size={12} /> : <Copy size={12} />}
                        </button>
                      </div>
                      <div className="result-line">
                        <span className="result-label">结果：</span>
                        <span className="result-value">{funcB.examples[i].result}</span>
                      </div>
                      <p className="explanation">{funcB.examples[i].explanation}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
