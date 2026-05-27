import { X } from 'lucide-react';
import { ExcelFunction } from '../types';
import './ComparePanel.css';

interface ComparePanelProps {
  funcA: ExcelFunction;
  funcB: ExcelFunction;
  onClose: () => void;
}

function ParamRow({ a, b }: { a?: ExcelFunction['parameters'][0]; b?: ExcelFunction['parameters'][0] }) {
  return (
    <tr className="compare-param-row">
      <td className="compare-cell param-name">{a ? <code>{a.name}</code> : '—'}</td>
      <td className="compare-cell param-type">
        {a ? <span className={`ptype ${a.required ? 'req' : 'opt'}`}>{a.type}</span> : '—'}
      </td>
      <td className="compare-cell param-desc">{a ? a.description : ''}</td>
      <td className="compare-cell param-name">{b ? <code>{b.name}</code> : '—'}</td>
      <td className="compare-cell param-type">
        {b ? <span className={`ptype ${b.required ? 'req' : 'opt'}`}>{b.type}</span> : '—'}
      </td>
      <td className="compare-cell param-desc">{b ? b.description : ''}</td>
    </tr>
  );
}

export default function ComparePanel({ funcA, funcB, onClose }: ComparePanelProps) {
  const maxParams = Math.max(funcA.parameters.length, funcB.parameters.length);

  return (
    <div className="compare-overlay" onClick={onClose}>
      <div className="compare-panel" onClick={(e) => e.stopPropagation()}>
        <div className="compare-header">
          <h2>函数对比</h2>
          <button className="compare-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="compare-content">
          {/* Column headers */}
          <div className="compare-col-headers">
            <div className="compare-col-header left">
              <h3 className="compare-func-name">{funcA.name}</h3>
              <span className="compare-func-cat">{funcA.category}</span>
            </div>
            <div className="compare-col-header right">
              <h3 className="compare-func-name">{funcB.name}</h3>
              <span className="compare-func-cat">{funcB.category}</span>
            </div>
          </div>

          {/* Description */}
          <div className="compare-section">
            <h4 className="compare-section-title">函数说明</h4>
            <div className="compare-row">
              <div className="compare-half">{funcA.description}</div>
              <div className="compare-half">{funcB.description}</div>
            </div>
          </div>

          {/* Syntax */}
          <div className="compare-section">
            <h4 className="compare-section-title">语法</h4>
            <div className="compare-row">
              <div className="compare-half">
                <code className="compare-syntax">{funcA.syntax}</code>
              </div>
              <div className="compare-half">
                <code className="compare-syntax">{funcB.syntax}</code>
              </div>
            </div>
          </div>

          {/* Parameters */}
          <div className="compare-section">
            <h4 className="compare-section-title">参数对照</h4>
            <table className="compare-params-table">
              <thead>
                <tr>
                  <th colSpan={3} className="compare-th left">{funcA.name}</th>
                  <th colSpan={3} className="compare-th right">{funcB.name}</th>
                </tr>
                <tr className="compare-sub-header">
                  <th>参数名</th><th>类型</th><th>说明</th>
                  <th>参数名</th><th>类型</th><th>说明</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: maxParams }).map((_, i) => (
                  <ParamRow
                    key={i}
                    a={funcA.parameters[i]}
                    b={funcB.parameters[i]}
                  />
                ))}
              </tbody>
            </table>
          </div>

          {/* Return value (from description) */}
          <div className="compare-section">
            <h4 className="compare-section-title">返回值</h4>
            <div className="compare-row">
              <div className="compare-half">{funcA.description}</div>
              <div className="compare-half">{funcB.description}</div>
            </div>
          </div>

          {/* Examples */}
          <div className="compare-section">
            <h4 className="compare-section-title">示例对比</h4>
            <div className="compare-examples">
              <div className="compare-half examples-col">
                <h5 className="examples-col-title">{funcA.name} 示例</h5>
                {funcA.examples.map((ex, i) => (
                  <div key={i} className="compare-example-item">
                    <div className="compare-example-title">{ex.description}</div>
                    <code className="compare-example-formula">{ex.formula}</code>
                    <div className="compare-example-result">结果：{ex.result}</div>
                    <p className="compare-example-expl">{ex.explanation}</p>
                  </div>
                ))}
              </div>
              <div className="compare-half examples-col">
                <h5 className="examples-col-title">{funcB.name} 示例</h5>
                {funcB.examples.map((ex, i) => (
                  <div key={i} className="compare-example-item">
                    <div className="compare-example-title">{ex.description}</div>
                    <code className="compare-example-formula">{ex.formula}</code>
                    <div className="compare-example-result">结果：{ex.result}</div>
                    <p className="compare-example-expl">{ex.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
