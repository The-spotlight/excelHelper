import { useState, useEffect } from 'react';
import { ExcelFunction, LearningStatus } from '../types';
import { getFunctionLearningData, LEARNING_DATA_UPDATED_EVENT } from '../utils/learningStorage';
import './FunctionList.css';

interface FunctionListProps {
  functions: ExcelFunction[];
  selectedFunction: ExcelFunction | null;
  onSelectFunction: (func: ExcelFunction) => void;
}

export default function FunctionList({ functions, selectedFunction, onSelectFunction }: FunctionListProps) {
  return (
    <div className="function-list">
      <div className="function-list-header">
        <h2>函数列表</h2>
        <span className="function-count">{functions.length} 个函数</span>
      </div>
      <div className="function-items">
        {functions.length === 0 ? (
          <div className="empty-state">
            <p>没有找到匹配的函数</p>
            <p className="empty-hint">尝试调整搜索条件或选择其他分类</p>
          </div>
        ) : (
          functions.map(func => (
            <div
              key={func.id}
              className={`function-item ${selectedFunction?.id === func.id ? 'active' : ''}`}
              onClick={() => onSelectFunction(func)}
            >
              <div className="function-item-header">
                <h3 className="function-name">{func.name}</h3>
                <span className="function-category">{func.category}</span>
              </div>
              <p className="function-description">{func.description}</p>
              <div className="function-meta">
                <span className="function-examples-count">
                  {func.examples.length} 个示例
                </span>
                <LearningStatusBadge functionId={func.id} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

interface LearningStatusBadgeProps {
  functionId: string;
}

function LearningStatusBadge({ functionId }: LearningStatusBadgeProps) {
  const [learningData, setLearningData] = useState(() => getFunctionLearningData(functionId));

  useEffect(() => {
    const handleDataUpdate = () => {
      setLearningData(getFunctionLearningData(functionId));
    };

    window.addEventListener(LEARNING_DATA_UPDATED_EVENT, handleDataUpdate);
    return () => window.removeEventListener(LEARNING_DATA_UPDATED_EVENT, handleDataUpdate);
  }, [functionId]);
  
  const getStatusInfo = (status: LearningStatus) => {
    switch (status) {
      case 'in_progress':
        return { label: '学习中', className: 'status-in-progress' };
      case 'mastered':
        return { label: '已掌握', className: 'status-mastered' };
      default:
        return { label: '未学习', className: 'status-not-started' };
    }
  };

  const { label, className } = getStatusInfo(learningData.status);

  return (
    <span className={`learning-status ${className}`}>
      {label}
    </span>
  );
}
