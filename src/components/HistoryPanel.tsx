import { Clock, Trash2, X } from 'lucide-react';
import { HistoryRecord } from '../types';
import { formatViewTime } from '../utils/history';
import './HistoryPanel.css';

interface HistoryPanelProps {
  history: HistoryRecord[];
  onSelect: (functionId: string) => void;
  onDelete: (functionId: string) => void;
  onClear: () => void;
  onClose: () => void;
  isOpen: boolean;
}

export default function HistoryPanel({ 
  history, 
  onSelect, 
  onDelete, 
  onClear, 
  onClose, 
  isOpen 
}: HistoryPanelProps) {
  if (!isOpen) return null;

  return (
    <div className="history-overlay" onClick={onClose}>
      <div className="history-panel" onClick={e => e.stopPropagation()}>
        <div className="history-header">
          <div className="history-title">
            <Clock size={20} />
            <h3>浏览历史</h3>
          </div>
          <div className="history-actions">
            {history.length > 0 && (
              <button 
                className="clear-btn"
                onClick={onClear}
              >
                清空全部
              </button>
            )}
            <button className="close-panel-btn" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        </div>
        
        <div className="history-content">
          {history.length === 0 ? (
            <div className="empty-history">
              <Clock size={48} className="empty-icon" />
              <p>暂无浏览记录</p>
              <span>查看函数后会自动记录在这里</span>
            </div>
          ) : (
            <ul className="history-list">
              {history.map(record => (
                <li key={record.functionId} className="history-item">
                  <button 
                    className="history-item-content"
                    onClick={() => onSelect(record.functionId)}
                  >
                    <div className="history-item-info">
                      <span className="history-function-name">{record.functionName}</span>
                      <span className="history-category">{record.category}</span>
                    </div>
                    <span className="history-time">{formatViewTime(record.viewedAt)}</span>
                  </button>
                  <button 
                    className="delete-history-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(record.functionId);
                    }}
                    title="删除记录"
                  >
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
