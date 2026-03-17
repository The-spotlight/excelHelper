import { ExcelFunction, LearningStatus } from '../types';
import './FunctionList.css';

interface FunctionListProps {
  functions: ExcelFunction[];
  selectedFunction: ExcelFunction | null;
  onSelectFunction: (func: ExcelFunction) => void;
  getStatus: (functionId: string) => LearningStatus;
}

const statusConfig: Record<LearningStatus, { label: string; className: string }> = {
  unlearned: { label: '未学习', className: 'status-unlearned' },
  learning: { label: '学习中', className: 'status-learning' },
  mastered: { label: '已掌握', className: 'status-mastered' }
};

export default function FunctionList({ 
  functions, 
  selectedFunction, 
  onSelectFunction,
  getStatus 
}: FunctionListProps) {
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
          functions.map(func => {
            const status = getStatus(func.id);
            const statusInfo = statusConfig[status];
            
            return (
              <div
                key={func.id}
                className={`function-item ${selectedFunction?.id === func.id ? 'active' : ''}`}
                onClick={() => onSelectFunction(func)}
              >
                <div className="function-item-header">
                  <h3 className="function-name">{func.name}</h3>
                  <div className="function-item-badges">
                    <span className={`status-badge ${statusInfo.className}`}>
                      {statusInfo.label}
                    </span>
                    <span className="function-category">{func.category}</span>
                  </div>
                </div>
                <p className="function-description">{func.description}</p>
                <div className="function-meta">
                  <span className="function-examples-count">
                    {func.examples.length} 个示例
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
