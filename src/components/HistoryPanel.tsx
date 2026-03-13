import { History, Trash2, X } from 'lucide-react';
import { HistoryItem } from '../types';
import { formatViewedTime } from '../utils/historyUtils';
import { categories } from '../data/functions';
import './HistoryPanel.css';

interface HistoryPanelProps {
  history: HistoryItem[];
  isOpen: boolean;
  onClose: () => void;
  onSelectFunction: (functionId: string) => void;
  onRemoveItem: (functionId: string) => void;
  onClearAll: () => void;
}

export default function HistoryPanel({
  history,
  isOpen,
  onClose,
  onSelectFunction,
  onRemoveItem,
  onClearAll
}: HistoryPanelProps) {
  if (!isOpen) return null;

  const getCategoryInfo = (categoryId: string) => {
    return categories.find(c => c.id === categoryId) || { icon: '📋', color: '#667eea' };
  };

  return (
    <>
      <div className="history-overlay" onClick={onClose} />
      <div className="history-panel">
        <div className="history-panel-header">
          <div className="history-panel-title">
            <History size={20} />
            <h3>浏览历史</h3>
          </div>
          <button className="history-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        
        {history.length === 0 ? (
          <div className="history-empty">
            <History size={48} strokeWidth={1} />
            <p>暂无浏览记录</p>
          </div>
        ) : (
          <>
            <div className="history-list">
              {history.map((item) => {
                const categoryInfo = getCategoryInfo(item.category);
                return (
                  <div key={item.functionId} className="history-item">
                    <div 
                      className="history-item-content"
                      onClick={() => {
                        onSelectFunction(item.functionId);
                        onClose();
                      }}
                    >
                      <span className="history-item-icon">{categoryInfo.icon}</span>
                      <div className="history-item-info">
                        <span className="history-item-name">{item.functionName}</span>
                        <span className="history-item-time">{formatViewedTime(item.viewedAt)}</span>
                      </div>
                    </div>
                    <button 
                      className="history-item-delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveItem(item.functionId);
                      }}
                      title="删除此记录"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="history-panel-footer">
              <button className="history-clear-btn" onClick={onClearAll}>
                <Trash2 size={16} />
                清空全部历史
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
