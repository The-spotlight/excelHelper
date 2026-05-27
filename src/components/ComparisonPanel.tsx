import { X } from 'lucide-react';
import { ExcelFunction } from '../types';
import './ComparisonPanel.css';

interface ComparisonPanelProps {
  func1: ExcelFunction;
  func2: ExcelFunction;
  onClose: () => void;
}

export default function ComparisonPanel({ func1, func2, onClose }: ComparisonPanelProps) {
  const maxParams = Math.max(func1.parameters.length, func2.parameters.length);
  const maxExamples = Math.max(func1.examples.length, func2.examples.length);

  return (
    <div className="comparison-overlay" onClick={onClose}>
      <div className="comparison-panel" onClick={(e) => e.stopPropagation()}>
        <div className="comparison-header">
          <h2>函数对比</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="comparison-content">
          <div className="comparison-row">
            <div className="comparison-cell header">函数名称</div>
            <div className="comparison-cell left">
              <h3>{func1.name}</h3>
              <span className="category-badge">{func1.category}</span>
            </div>
            <div className="comparison-cell right">
              <h3>{func2.name}</h3>
              <span className="category-badge">{func2.category}</span>
            </div>
          </div>

          <div className="comparison-row">
            <div className="comparison-cell header">语法</div>
            <div className="comparison-cell left">
              <code>{func1.syntax}</code>
            </div>
            <div className="comparison-cell right">
              <code>{func2.syntax}</code>
            </div>
          </div>

          {Array.from({ length: maxParams }).map((_, i) => {
            const param1 = func1.parameters[i];
            const param2 = func2.parameters[i];
            return (
              <div key={`param-${i}`} className="comparison-row param-row">
                <div className="comparison-cell header">参数 {i + 1}</div>
                <div className="comparison-cell left">
                  {param1 ? (
                    <div className="param-item">
                      <div className="param-header">
                        <code className="param-name">{param1.name}</code>
                        <span className={`param-type ${param1.required ? 'required' : 'optional'}`}>
                          {param1.type}
                        </span>
                        <span className={`param-required ${param1.required ? 'required' : 'optional'}`}>
                          {param1.required ? '必填' : '选填'}
                        </span>
                      </div>
                      <p className="param-desc">{param1.description}</p>
                    </div>
                  ) : (
                    <div className="param-item empty">
                      <span className="no-param">无此参数</span>
                    </div>
                  )}
                </div>
                <div className="comparison-cell right">
                  {param2 ? (
                    <div className="param-item">
                      <div className="param-header">
                        <code className="param-name">{param2.name}</code>
                        <span className={`param-type ${param2.required ? 'required' : 'optional'}`}>
                          {param2.type}
                        </span>
                        <span className={`param-required ${param2.required ? 'required' : 'optional'}`}>
                          {param2.required ? '必填' : '选填'}
                        </span>
                      </div>
                      <p className="param-desc">{param2.description}</p>
                    </div>
                  ) : (
                    <div className="param-item empty">
                      <span className="no-param">无此参数</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          <div className="comparison-row">
            <div className="comparison-cell header">返回值</div>
            <div className="comparison-cell left">
              {func1.returns ? (
                <div className="returns-item">
                  <code>{func1.returns}</code>
                </div>
              ) : (
                <div className="returns-item empty">
                  <span className="no-returns">未提供返回值信息</span>
                </div>
              )}
            </div>
            <div className="comparison-cell right">
              {func2.returns ? (
                <div className="returns-item">
                  <code>{func2.returns}</code>
                </div>
              ) : (
                <div className="returns-item empty">
                  <span className="no-returns">未提供返回值信息</span>
                </div>
              )}
            </div>
          </div>

          {Array.from({ length: maxExamples }).map((_, i) => {
            const ex1 = func1.examples[i];
            const ex2 = func2.examples[i];
            return (
              <div key={`example-${i}`} className="comparison-row">
                <div className="comparison-cell header">示例 {i + 1}</div>
                <div className="comparison-cell left">
                  {ex1 ? (
                    <div className="example-item">
                      <h4>{ex1.description}</h4>
                      <code>{ex1.formula}</code>
                      <div className="example-result">结果: {ex1.result}</div>
                      <p>{ex1.explanation}</p>
                    </div>
                  ) : (
                    <div className="example-item empty">
                      <span className="no-param">无此示例</span>
                    </div>
                  )}
                </div>
                <div className="comparison-cell right">
                  {ex2 ? (
                    <div className="example-item">
                      <h4>{ex2.description}</h4>
                      <code>{ex2.formula}</code>
                      <div className="example-result">结果: {ex2.result}</div>
                      <p>{ex2.explanation}</p>
                    </div>
                  ) : (
                    <div className="example-item empty">
                      <span className="no-param">无此示例</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
