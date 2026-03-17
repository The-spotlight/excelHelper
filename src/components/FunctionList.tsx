import { ExcelFunction, LearningStatus } from '../types';
import { learningManager, getStatusColor, getStatusText, getStatusIcon } from '../utils/learningProgress';
import './FunctionList.css';

interface FunctionListProps {
  functions: ExcelFunction[];
  selectedFunction: ExcelFunction | null;
  onSelectFunction: (func: ExcelFunction) => void;
  onProgressUpdate?: () => void;
}

export default function FunctionList({ functions, selectedFunction, onSelectFunction, onProgressUpdate }: FunctionListProps) {
  const getNextStatus = (currentStatus: LearningStatus): LearningStatus => {
    switch (currentStatus) {
      case 'not-started':
        return 'learning';
      case 'learning':
        return 'mastered';
      case 'mastered':
        return 'not-started';
      default:
        return 'not-started';
    }
  };

  const handleStatusToggle = (e: React.MouseEvent, funcId: string) => {
    e.stopPropagation();
    const currentProgress = learningManager.getProgress(funcId);
    const nextStatus = getNextStatus(currentProgress.status);
    learningManager.updateStatus(funcId, nextStatus);
    onProgressUpdate?.();
  };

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
            const progress = learningManager.getProgress(func.id);
            const statusColor = getStatusColor(progress.status);
            const statusText = getStatusText(progress.status);
            const statusIcon = getStatusIcon(progress.status);

            return (
              <div
                key={func.id}
                className={`function-item ${selectedFunction?.id === func.id ? 'active' : ''}`}
                onClick={() => onSelectFunction(func)}
              >
                <div className="function-item-header">
                  <h3 className="function-name">{func.name}</h3>
                  <div className="function-badges">
                    <span
                      className="status-badge"
                      style={{ backgroundColor: `${statusColor}20`, color: statusColor, borderColor: `${statusColor}40` }}
                      onClick={(e) => handleStatusToggle(e, func.id)}
                      title="点击切换学习状态"
                    >
                      <span className="status-icon">{statusIcon}</span>
                      <span className="status-text">{statusText}</span>
                    </span>
                    <span className="function-category">{func.category}</span>
                  </div>
                </div>
                <p className="function-description">{func.description}</p>
                <div className="function-meta">
                  <span className="function-examples-count">
                    {func.examples.length} 个示例
                  </span>
                  {progress.notes && (
                    <span className="function-notes-indicator" title="已有学习笔记">
                      📝
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
