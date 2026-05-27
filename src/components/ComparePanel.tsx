import { X } from 'lucide-react';
import { ExcelFunction } from '../types';
import './ComparePanel.css';

interface ComparePanelProps {
  funcA: ExcelFunction;
  funcB: ExcelFunction;
  onClose: () => void;
}

export default function ComparePanel({ funcA, funcB, onClose }: ComparePanelProps) {
  const maxParams = Math.max(funcA.parameters.length, funcB.parameters.length);
  const maxExamples = Math.max(funcA.examples.length, funcB.examples.length);

  return (
    <div className="compare-overlay" onClick={onClose}>
      <div className="compare-panel" onClick={e => e.stopPropagation()}>
        <div className="compare-header">
          <h2>函数对比</h2>
          <button className="compare-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="compare-body">
          {/* 函数名 */}
          <div className="compare-row compare-row-title">
            <div className="compare-label">函数名</div>
            <div className="compare-cell cell-left">
              <span className="compare-func-name">{funcA.name}</span>
              <span className="compare-func-category">{funcA.category}</span>
            </div>
            <div className="compare-cell cell-right">
              <span className="compare-func-name">{funcB.name}</span>
              <span className="compare-func-category">{funcB.category}</span>
            </div>
          </div>

          {/* 说明 */}
          <div className="compare-row">
            <div className="compare-label">说明</div>
            <div className="compare-cell cell-left">{funcA.description}</div>
            <div className="compare-cell cell-right">{funcB.description}</div>
          </div>

          {/* 语法 */}
          <div className="compare-row">
            <div className="compare-label">语法</div>
            <div className="compare-cell cell-left"><code>{funcA.syntax}</code></div>
            <div className="compare-cell cell-right"><code>{funcB.syntax}</code></div>
          </div>

          {/* 参数逐行对照：参数名/类型/必填/说明四字段对齐 */}
          <div className="compare-section-title">参数对照</div>
          {Array.from({ length: maxParams }, (_, i) => {
            const pA = funcA.parameters[i];
            const pB = funcB.parameters[i];
            return (
              <div key={i} className="compare-row compare-row-param">
                <div className="compare-label">参数 {i + 1}</div>
                <div className="compare-cell cell-left">
                  {pA ? (
                    <div className="param-card">
                      <div className="param-field"><span className="param-field-label">参数名</span><span className="param-field-value"><strong>{pA.name}</strong></span></div>
                      <div className="param-field"><span className="param-field-label">类型</span><span className="param-field-value">{pA.type}</span></div>
                      <div className="param-field"><span className="param-field-label">必填</span><span className="param-field-value"><span className={`param-badge ${pA.required ? 'required' : 'optional'}`}>{pA.required ? '必填' : '选填'}</span></span></div>
                      <div className="param-field"><span className="param-field-label">说明</span><span className="param-field-value">{pA.description}</span></div>
                    </div>
                  ) : <span className="compare-empty">—</span>}
                </div>
                <div className="compare-cell cell-right">
                  {pB ? (
                    <div className="param-card">
                      <div className="param-field"><span className="param-field-label">参数名</span><span className="param-field-value"><strong>{pB.name}</strong></span></div>
                      <div className="param-field"><span className="param-field-label">类型</span><span className="param-field-value">{pB.type}</span></div>
                      <div className="param-field"><span className="param-field-label">必填</span><span className="param-field-value"><span className={`param-badge ${pB.required ? 'required' : 'optional'}`}>{pB.required ? '必填' : '选填'}</span></span></div>
                      <div className="param-field"><span className="param-field-label">说明</span><span className="param-field-value">{pB.description}</span></div>
                    </div>
                  ) : <span className="compare-empty">—</span>}
                </div>
              </div>
            );
          })}

          {/* 返回值 */}
          <div className="compare-section-title">返回值</div>
          <div className="compare-row">
            <div className="compare-label">返回值</div>
            <div className="compare-cell cell-left">{funcA.description}</div>
            <div className="compare-cell cell-right">{funcB.description}</div>
          </div>

          {/* 示例对照 */}
          <div className="compare-section-title">示例对照</div>
          {Array.from({ length: maxExamples }, (_, i) => {
            const eA = funcA.examples[i];
            const eB = funcB.examples[i];
            return (
              <div key={i} className="compare-row compare-row-example">
                <div className="compare-label">示例 {i + 1}</div>
                <div className="compare-cell cell-left">
                  {eA ? (
                    <>
                      <div className="example-desc">{eA.description}</div>
                      <code className="example-code">{eA.formula}</code>
                      <div className="example-res">结果：{eA.result}</div>
                      <div className="example-exp">{eA.explanation}</div>
                    </>
                  ) : <span className="compare-empty">—</span>}
                </div>
                <div className="compare-cell cell-right">
                  {eB ? (
                    <>
                      <div className="example-desc">{eB.description}</div>
                      <code className="example-code">{eB.formula}</code>
                      <div className="example-res">结果：{eB.result}</div>
                      <div className="example-exp">{eB.explanation}</div>
                    </>
                  ) : <span className="compare-empty">—</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
