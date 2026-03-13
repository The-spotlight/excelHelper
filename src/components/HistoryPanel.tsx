import { useState, useEffect, useRef } from 'react';
import { History, X, Trash2, Clock, ChevronRight } from 'lucide-react';
import { HistoryRecord, getHistory, removeFromHistory, clearHistory, getCategoryColor } from '../utils/historyStorage';
import './HistoryPanel.css';

interface HistoryPanelProps {
  onSelectFunction: (functionId: string) => void;
}

export default function HistoryPanel({ onSelectFunction }: HistoryPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setHistory(getHistory());
    }
  }, [isOpen]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleDeleteItem = (e: React.MouseEvent, functionId: string) => {
    e.stopPropagation();
    removeFromHistory(functionId);
    setHistory(getHistory());
  };

  const handleClearAll = () => {
    clearHistory();
    setHistory([]);
  };

  const handleSelectItem = (functionId: string) => {
    onSelectFunction(functionId);
    setIsOpen(false);
  };

  const formatTime = (timestamp: number): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    
    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="history-panel-container" ref={panelRef}>
      <button
        className="history-toggle-btn"
        onClick={() => setIsOpen(!isOpen)}
        title="浏览历史"
      >
        <History size={20} />
        {history.length > 0 && <span className="history-badge">{history.length}</span>}
      </button>

      {isOpen && (
        <div className="history-dropdown">
          <div className="history-header">
            <div className="history-title">
              <Clock size={16} />
              <span>浏览历史</span>
            </div>
            <button
              className="history-close-btn"
              onClick={() => setIsOpen(false)}
            >
              <X size={16} />
            </button>
          </div>

          {history.length === 0 ? (
            <div className="history-empty">
              <History size={40} />
              <p>暂无浏览记录</p>
              <span>查看函数后将自动记录</span>
            </div>
          ) : (
            <>
              <div className="history-list">
                {history.map((item) => (
                  <div
                    key={item.functionId}
                    className="history-item"
                    onClick={() => handleSelectItem(item.functionId)}
                  >
                    <div className="history-item-content">
                      <div className="history-item-main">
                        <span className="history-function-name">{item.functionName}</span>
                        <span
                          className="history-category"
                          style={{ backgroundColor: getCategoryColor(item.category) }}
                        >
                          {item.category}
                        </span>
                      </div>
                      <div className="history-item-meta">
                        <Clock size={12} />
                        <span>{formatTime(item.viewedAt)}</span>
                      </div>
                    </div>
                    <div className="history-item-actions">
                      <ChevronRight size={16} className="history-arrow" />
                      <button
                        className="history-delete-btn"
                        onClick={(e) => handleDeleteItem(e, item.functionId)}
                        title="删除记录"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="history-footer">
                <button className="history-clear-btn" onClick={handleClearAll}>
                  <Trash2 size={14} />
                  <span>清空全部</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
