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
          const colIndex = parseInt(inputs.colIndex) || 1;
          const exactMatch = inputs.exactMatch === 'true';
          
          if (!lookupValue || !tableData) {
            setError('请填写查找值和表格数据');
            return;
          }
          
          // 解析表格数据（格式：值1,结果1;值2,结果2;值3,结果3）
          const rows = tableData.split(';').map(row => row.split(','));
          const foundRow = rows.find(row => {
            if (exactMatch) {
              return row[0] === lookupValue;
            } else {
              // 近似匹配：找到小于等于查找值的最大值
              return parseFloat(row[0]) <= parseFloat(lookupValue);
            }
          });
          
          if (foundRow && foundRow[colIndex - 1]) {
            setResult(foundRow[colIndex - 1]);
          } else {
            setResult('#N/A');
          }
          break;
        
        case 'count':
          const countValues = Object.values(inputs)
            .filter(v => v)
            .map(v => parseFloat(v));
          const numberCount = countValues.filter(v => !isNaN(v)).length;
          setResult(numberCount.toString());
          break;
        
        case 'countif':
          const countRange = inputs.countRange || '';
          const countCriteria = inputs.countCriteria || '';
          
          if (!countRange || !countCriteria) {
            setError('请填写范围和条件');
            return;
          }
          
          const rangeItems = countRange.split(',').map(item => item.trim());
          let count = 0;
          
          // 简单的条件解析
          const match = countCriteria.match(/^([><=!]+)?(.*)$/);
          const operator = match ? match[1] || '=' : '=';
          const criteriaValue = match ? match[2] : countCriteria;
          
          rangeItems.forEach(item => {
            const itemValue = parseFloat(item);
            const criteriaNum = parseFloat(criteriaValue);
            
            if (!isNaN(itemValue) && !isNaN(criteriaNum)) {
              // 数字比较
              switch (operator) {
                case '>': count += itemValue > criteriaNum ? 1 : 0; break;
                case '<': count += itemValue < criteriaNum ? 1 : 0; break;
                case '>=': count += itemValue >= criteriaNum ? 1 : 0; break;
                case '<=': count += itemValue <= criteriaNum ? 1 : 0; break;
                case '=': count += itemValue === criteriaNum ? 1 : 0; break;
                case '!=': count += itemValue !== criteriaNum ? 1 : 0; break;
                default: count += itemValue === criteriaNum ? 1 : 0;
              }
            } else {
              // 文本比较（支持通配符*）
              const regex = new RegExp('^' + criteriaValue.replace(/\*/g, '.*') + '$', 'i');
              if (regex.test(item)) count++;
            }
          });
          
          setResult(count.toString());
          break;
        
        case 'sumif':
          const sumRange = inputs.sumRange || '';
          const sumCriteria = inputs.sumCriteria || '';
          const sumValuesRange = inputs.sumValuesRange || sumRange;
          
          if (!sumRange || !sumCriteria) {
            setError('请填写范围和条件');
            return;
          }
          
          const sumRangeItems = sumRange.split(',').map(item => item.trim());
          const sumValuesItems = sumValuesRange.split(',').map(item => parseFloat(item.trim()));
          let sumTotal = 0;
          
          sumRangeItems.forEach((item, index) => {
            const itemValue = parseFloat(item);
            const criteriaNum = parseFloat(sumCriteria);
            
            if (!isNaN(itemValue) && !isNaN(criteriaNum) && !isNaN(sumValuesItems[index])) {
              if (itemValue > criteriaNum) {
                sumTotal += sumValuesItems[index];
              }
            } else if (item === sumCriteria && !isNaN(sumValuesItems[index])) {
              sumTotal += sumValuesItems[index];
            }
          });
          
          setResult(sumTotal.toString());
          break;
        
        case 'concatenate':
          const concatValues = Object.values(inputs).filter(v => v);
          setResult(concatValues.join(''));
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

  // 根据函数类型生成输入框
  const renderInputs = () => {
    if (func.id === 'sum' || func.id === 'average' || func.id === 'max' || func.id === 'min' || func.id === 'count') {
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
          <label>表格数据（格式：值1,结果1;值2,结果2）：</label>
          <input
            type="text"
            placeholder="例如: 苹果,10;香蕉,5;橙子,8"
            value={inputs.tableData || ''}
            onChange={(e) => setInputs({ ...inputs, tableData: e.target.value })}
            className="demo-input"
          />
          <label>要返回的列号（从1开始）：</label>
          <input
            type="number"
            placeholder="例如: 2"
            value={inputs.colIndex || ''}
            onChange={(e) => setInputs({ ...inputs, colIndex: e.target.value })}
            className="demo-input"
          />
          <label>匹配类型：</label>
          <select
            value={inputs.exactMatch || 'true'}
            onChange={(e) => setInputs({ ...inputs, exactMatch: e.target.value })}
            className="demo-input"
          >
            <option value="true">精确匹配</option>
            <option value="false">近似匹配</option>
          </select>
        </div>
      );
    }

    if (func.id === 'countif') {
      return (
        <div className="demo-inputs">
          <label>要计数的范围（用逗号分隔）：</label>
          <input
            type="text"
            placeholder="例如: 10,20,30,40,50"
            value={inputs.countRange || ''}
            onChange={(e) => setInputs({ ...inputs, countRange: e.target.value })}
            className="demo-input"
          />
          <label>条件（支持比较运算符和通配符*）：</label>
          <input
            type="text"
            placeholder="例如: >25 或 苹果 或 张*"
            value={inputs.countCriteria || ''}
            onChange={(e) => setInputs({ ...inputs, countCriteria: e.target.value })}
            className="demo-input"
          />
        </div>
      );
    }

    if (func.id === 'sumif') {
      return (
        <div className="demo-inputs">
          <label>要应用条件的范围（用逗号分隔）：</label>
          <input
            type="text"
            placeholder="例如: 10,20,30,40,50"
            value={inputs.sumRange || ''}
            onChange={(e) => setInputs({ ...inputs, sumRange: e.target.value })}
            className="demo-input"
          />
          <label>条件：</label>
          <input
            type="text"
            placeholder="例如: >25"
            value={inputs.sumCriteria || ''}
            onChange={(e) => setInputs({ ...inputs, sumCriteria: e.target.value })}
            className="demo-input"
          />
          <label>要求和的范围（可选，用逗号分隔）：</label>
          <input
            type="text"
            placeholder="例如: 1,2,3,4,5"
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
            {[1, 2, 3, 4].map(i => (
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
                ={func.name}({Object.values(inputs).filter(v => v).join(', ')})
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
