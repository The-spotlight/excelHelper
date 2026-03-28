import { useState, useEffect } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { ExcelFunction } from '../types';
import './InteractiveDemo.css';

interface InteractiveDemoProps {
  func: ExcelFunction;
}

export default function InteractiveDemo({ func }: InteractiveDemoProps) {
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [result, setResult] = useState<string>('');
  const [error, setError] = useState<string>('');

  // 当函数切换时，重置所有状态
  useEffect(() => {
    setInputs({});
    setResult('');
    setError('');
  }, [func.id]);

  // 简单的函数计算逻辑（演示用）
  const calculateResult = () => {
    setError('');
    try {
      switch (func.id) {
        case 'sum':
          const sumValues = Object.values(inputs)
            .filter(v => v)
            .map(v => parseFloat(v) || 0);
          if (sumValues.length === 0) {
            setError('请输入至少一个数字');
            return;
          }
          setResult(sumValues.reduce((a, b) => a + b, 0).toString());
          break;
        
        case 'average':
          const avgValues = Object.values(inputs)
            .filter(v => v)
            .map(v => parseFloat(v) || 0);
          if (avgValues.length === 0) {
            setError('请输入至少一个数字');
            return;
          }
          const avg = avgValues.reduce((a, b) => a + b, 0) / avgValues.length;
          setResult(avg.toFixed(2));
          break;
        
        case 'max':
          const maxValues = Object.values(inputs)
            .filter(v => v)
            .map(v => parseFloat(v) || 0);
          if (maxValues.length === 0) {
            setError('请输入至少一个数字');
            return;
          }
          setResult(Math.max(...maxValues).toString());
          break;
        
        case 'min':
          const minValues = Object.values(inputs)
            .filter(v => v)
            .map(v => parseFloat(v) || 0);
          if (minValues.length === 0) {
            setError('请输入至少一个数字');
            return;
          }
          setResult(Math.min(...minValues).toString());
          break;
        
        case 'if':
          const condition = inputs.condition || '';
          const trueValue = inputs.trueValue || '';
          const falseValue = inputs.falseValue || '';
          if (!condition || !trueValue || !falseValue) {
            setError('请填写所有条件值');
            return;
          }
          // 简单的条件判断：如果condition是数字，判断是否>0
          const condValue = parseFloat(condition);
          if (!isNaN(condValue)) {
            setResult(condValue > 0 ? trueValue : falseValue);
          } else {
            setResult(condition ? trueValue : falseValue);
          }
          break;
        
        case 'vlookup':
          const lookupValue = inputs.lookupValue || '';
          const tableData = inputs.tableData || '';
          const colIndex = parseInt(inputs.colIndex || '0');
          const rangeLookup = inputs.rangeLookup === 'true';
          
          if (!lookupValue || !tableData || !colIndex) {
            setError('请填写查找值、表格数据和列号');
            return;
          }
          
          // 解析表格数据（每行用换行分隔，每列用逗号分隔）
          const rows = tableData.trim().split('\n').map(row => row.split(',').map(cell => cell.trim()));
          if (rows.length === 0) {
            setError('表格数据格式无效');
            return;
          }
          
          // 查找匹配的行
          let foundRow: string[] | undefined;
          if (rangeLookup) {
            // 近似匹配（简化版）
            const numLookupValue = parseFloat(lookupValue);
            if (!isNaN(numLookupValue)) {
              let maxLessValue = -Infinity;
              for (const row of rows) {
                const rowValue = parseFloat(row[0]);
                if (!isNaN(rowValue) && rowValue <= numLookupValue && rowValue > maxLessValue) {
                  maxLessValue = rowValue;
                  foundRow = row;
                }
              }
            }
          } else {
            // 精确匹配
            foundRow = rows.find(row => row[0] === lookupValue);
          }
          
          if (foundRow && colIndex <= foundRow.length) {
            setResult(foundRow[colIndex - 1] || '');
          } else {
            setResult('#N/A (未找到匹配项)');
          }
          break;
        
        case 'count':
          const countValues = Object.values(inputs)
            .filter(v => v)
            .filter(v => !isNaN(parseFloat(v)));
          setResult(countValues.length.toString());
          break;
        
        case 'countif':
          const rangeData = inputs.rangeData || '';
          const criteria = inputs.criteria || '';
          
          if (!rangeData || !criteria) {
            setError('请填写范围数据和条件');
            return;
          }
          
          // 解析范围数据（用逗号分隔）
          const rangeValues = rangeData.split(',').map(v => v.trim());
          
          // 解析条件（支持 >, <, >=, <=, =, <>）
          let matchCount = 0;
          const match = criteria.match(/^([><=!]*)(.*)$/);
          const operator = match?.[1] || '=';
          const criteriaValue = match?.[2] || '';
          
          for (const value of rangeValues) {
            const numValue = parseFloat(value);
            const numCriteria = parseFloat(criteriaValue);
            let matches = false;
            
            if (!isNaN(numValue) && !isNaN(numCriteria)) {
              // 数字比较
              switch (operator) {
                case '>': matches = numValue > numCriteria; break;
                case '<': matches = numValue < numCriteria; break;
                case '>=': matches = numValue >= numCriteria; break;
                case '<=': matches = numValue <= numCriteria; break;
                case '=': case '': matches = numValue === numCriteria; break;
                case '<>': case '!=': matches = numValue !== numCriteria; break;
              }
            } else {
              // 文本比较
              matches = value === criteriaValue;
            }
            
            if (matches) matchCount++;
          }
          
          setResult(matchCount.toString());
          break;
        
        case 'sumif':
          const sumRange = inputs.sumRange || '';
          const sumCriteria = inputs.sumCriteria || '';
          const sumValuesRange = inputs.sumValuesRange || '';
          
          if (!sumRange || !sumCriteria) {
            setError('请填写范围和条件');
            return;
          }
          
          // 解析范围数据
          const rangeItems = sumRange.split(',').map(v => v.trim());
          const valuesItems = sumValuesRange 
            ? sumValuesRange.split(',').map(v => v.trim())
            : rangeItems;
          
          // 解析条件
          const sumMatch = sumCriteria.match(/^([><=!]*)(.*)$/);
          const sumOperator = sumMatch?.[1] || '=';
          const sumCriteriaVal = sumMatch?.[2] || '';
          
          let total = 0;
          for (let i = 0; i < Math.min(rangeItems.length, valuesItems.length); i++) {
            const value = rangeItems[i];
            const numValue = parseFloat(value);
            const numCriteria = parseFloat(sumCriteriaVal);
            let matches = false;
            
            if (!isNaN(numValue) && !isNaN(numCriteria)) {
              switch (sumOperator) {
                case '>': matches = numValue > numCriteria; break;
                case '<': matches = numValue < numCriteria; break;
                case '>=': matches = numValue >= numCriteria; break;
                case '<=': matches = numValue <= numCriteria; break;
                case '=': case '': matches = numValue === numCriteria; break;
                case '<>': case '!=': matches = numValue !== numCriteria; break;
              }
            } else {
              matches = value === sumCriteriaVal;
            }
            
            if (matches) {
              const val = parseFloat(valuesItems[i]);
              if (!isNaN(val)) total += val;
            }
          }
          
          setResult(total.toString());
          break;
        
        case 'concatenate':
          const concatValues = Object.values(inputs)
            .filter(v => v)
            .join('');
          setResult(concatValues);
          break;
        
        default:
          setResult('该函数的交互演示功能正在开发中...');
      }
    } catch (err) {
      setError('计算错误，请检查输入值');
    }
  };

  const resetDemo = () => {
    setInputs({});
    setResult('');
    setError('');
  };

  // 根据函数类型生成公式显示
  const renderFormula = () => {
    switch (func.id) {
      case 'vlookup':
        const parts = [
          inputs.lookupValue ? `"${inputs.lookupValue}"` : '',
          'table_array',
          inputs.colIndex || '',
          inputs.rangeLookup === 'true' ? 'TRUE' : 'FALSE'
        ].filter(v => v);
        return parts.join(', ');
      
      case 'countif':
        return [
          'range',
          inputs.criteria ? `"${inputs.criteria}"` : ''
        ].filter(v => v).join(', ');
      
      case 'sumif':
        const sumParts = [
          'range',
          inputs.sumCriteria ? `"${inputs.sumCriteria}"` : '',
          inputs.sumValuesRange ? 'sum_range' : ''
        ].filter(v => v);
        return sumParts.join(', ');
      
      default:
        return Object.values(inputs).filter(v => v).join(', ');
    }
  };

  // 根据函数类型生成输入框
  const renderInputs = () => {
    if (func.id === 'sum' || func.id === 'average' || func.id === 'max' || func.id === 'min') {
      return (
        <div className="demo-inputs">
          <label>输入数字（用逗号分隔或分别输入）：</label>
          <div className="number-inputs">
            {[1, 2, 3, 4].map(i => (
              <input
                key={i}
                type="number"
                placeholder={`数字 ${i}`}
                value={inputs[`num${i}`] || ''}
                onChange={(e) => setInputs({ ...inputs, [`num${i}`]: e.target.value })}
                className="demo-input"
              />
            ))}
          </div>
        </div>
      );
    }
    
    if (func.id === 'if') {
      return (
        <div className="demo-inputs">
          <label>条件值：</label>
          <input
            type="text"
            placeholder="例如: 60"
            value={inputs.condition || ''}
            onChange={(e) => setInputs({ ...inputs, condition: e.target.value })}
            className="demo-input"
          />
          <label>条件为真时返回：</label>
          <input
            type="text"
            placeholder="例如: 及格"
            value={inputs.trueValue || ''}
            onChange={(e) => setInputs({ ...inputs, trueValue: e.target.value })}
            className="demo-input"
          />
          <label>条件为假时返回：</label>
          <input
            type="text"
            placeholder="例如: 不及格"
            value={inputs.falseValue || ''}
            onChange={(e) => setInputs({ ...inputs, falseValue: e.target.value })}
            className="demo-input"
          />
        </div>
      );
    }
    
    if (func.id === 'vlookup') {
      return (
        <div className="demo-inputs">
          <label>查找值：</label>
          <input
            type="text"
            placeholder="例如: 苹果"
            value={inputs.lookupValue || ''}
            onChange={(e) => setInputs({ ...inputs, lookupValue: e.target.value })}
            className="demo-input"
          />
          <label>表格数据（每行用换行分隔，每列用逗号分隔）：</label>
          <textarea
            placeholder="例如:
苹果,5,红色
香蕉,3,黄色
橙子,4,橙色"
            value={inputs.tableData || ''}
            onChange={(e) => setInputs({ ...inputs, tableData: e.target.value })}
            className="demo-input demo-textarea"
            rows={5}
          />
          <label>返回列号（从1开始）：</label>
          <input
            type="number"
            placeholder="例如: 2"
            value={inputs.colIndex || ''}
            onChange={(e) => setInputs({ ...inputs, colIndex: e.target.value })}
            className="demo-input"
          />
          <label>匹配方式：</label>
          <select
            value={inputs.rangeLookup || 'false'}
            onChange={(e) => setInputs({ ...inputs, rangeLookup: e.target.value })}
            className="demo-input"
          >
            <option value="false">精确匹配</option>
            <option value="true">近似匹配</option>
          </select>
        </div>
      );
    }
    
    if (func.id === 'count') {
      return (
        <div className="demo-inputs">
          <label>输入值（数字将被计数）：</label>
          <div className="number-inputs">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <input
                key={i}
                type="text"
                placeholder={`值 ${i}`}
                value={inputs[`val${i}`] || ''}
                onChange={(e) => setInputs({ ...inputs, [`val${i}`]: e.target.value })}
                className="demo-input"
              />
            ))}
          </div>
        </div>
      );
    }
    
    if (func.id === 'countif') {
      return (
        <div className="demo-inputs">
          <label>范围数据（用逗号分隔）：</label>
          <input
            type="text"
            placeholder="例如: 10,20,30,40,50"
            value={inputs.rangeData || ''}
            onChange={(e) => setInputs({ ...inputs, rangeData: e.target.value })}
            className="demo-input"
          />
          <label>条件（支持 &gt;, &lt;, &gt;=, &lt;=, =, &lt;&gt;）：</label>
          <input
            type="text"
            placeholder="例如: >25"
            value={inputs.criteria || ''}
            onChange={(e) => setInputs({ ...inputs, criteria: e.target.value })}
            className="demo-input"
          />
        </div>
      );
    }
    
    if (func.id === 'sumif') {
      return (
        <div className="demo-inputs">
          <label>条件范围（用逗号分隔）：</label>
          <input
            type="text"
            placeholder="例如: 苹果,香蕉,苹果,橙子"
            value={inputs.sumRange || ''}
            onChange={(e) => setInputs({ ...inputs, sumRange: e.target.value })}
            className="demo-input"
          />
          <label>条件：</label>
          <input
            type="text"
            placeholder="例如: 苹果"
            value={inputs.sumCriteria || ''}
            onChange={(e) => setInputs({ ...inputs, sumCriteria: e.target.value })}
            className="demo-input"
          />
          <label>求和范围（用逗号分隔，可选，省略则对条件范围求和）：</label>
          <input
            type="text"
            placeholder="例如: 5,3,6,4"
            value={inputs.sumValuesRange || ''}
            onChange={(e) => setInputs({ ...inputs, sumValuesRange: e.target.value })}
            className="demo-input"
          />
        </div>
      );
    }
    
    if (func.id === 'concatenate') {
      return (
        <div className="demo-inputs">
          <label>输入要连接的文本：</label>
          <div className="number-inputs">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <input
                key={i}
                type="text"
                placeholder={`文本 ${i}`}
                value={inputs[`text${i}`] || ''}
                onChange={(e) => setInputs({ ...inputs, [`text${i}`]: e.target.value })}
                className="demo-input"
              />
            ))}
          </div>
        </div>
      );
    }

    return (
      <div className="demo-placeholder">
        <p>该函数的交互演示功能正在开发中...</p>
        <p className="demo-hint">请查看上方的示例了解如何使用此函数</p>
      </div>
    );
  };

  return (
    <div className="interactive-demo">
      <div className="demo-header">
        <h2>🎮 交互式演示</h2>
        <p>输入参数值，实时查看函数计算结果</p>
      </div>
      
      {renderInputs()}
      
      {(func.id === 'sum' || func.id === 'average' || func.id === 'max' || func.id === 'if' || func.id === 'min' || func.id === 'vlookup' || func.id === 'count' || func.id === 'countif' || func.id === 'sumif' || func.id === 'concatenate') && (
        <>
          <div className="demo-actions">
            <button className="btn btn-primary" onClick={calculateResult}>
              <Play size={16} />
              计算
            </button>
            <button className="btn btn-secondary" onClick={resetDemo}>
              <RotateCcw size={16} />
              重置
            </button>
          </div>
          
          {error && (
            <div className="demo-error">
              ⚠️ {error}
            </div>
          )}
          
          {result && !error && (
            <div className="demo-result">
              <div className="result-label">计算结果：</div>
              <div className="result-value">{result}</div>
              <div className="result-formula">
                ={func.name}({renderFormula()})
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
