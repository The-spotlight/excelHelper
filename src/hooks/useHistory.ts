import { useState, useEffect, useCallback } from 'react';
import { HistoryRecord } from '../types';
import { 
  getHistory, 
  addToHistory, 
  removeFromHistory, 
  clearHistory 
} from '../utils/history';

/**
 * 历史记录管理自定义Hook
 * 封装了历史记录的所有状态和操作逻辑
 */
export function useHistory() {
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  // 初始化时加载历史记录
  useEffect(() => {
    setHistory(getHistory());
  }, []);

  // 添加函数到历史记录
  const addRecord = useCallback((
    functionId: string, 
    functionName: string, 
    category: string
  ) => {
    const newHistory = addToHistory(functionId, functionName, category);
    setHistory(newHistory);
  }, []);

  // 删除单条记录
  const deleteRecord = useCallback((functionId: string) => {
    const newHistory = removeFromHistory(functionId);
    setHistory(newHistory);
  }, []);

  // 清空所有记录
  const clearAll = useCallback(() => {
    const newHistory = clearHistory();
    setHistory(newHistory);
  }, []);

  // 切换面板显示
  const togglePanel = useCallback(() => {
    setIsPanelOpen(prev => !prev);
  }, []);

  // 关闭面板
  const closePanel = useCallback(() => {
    setIsPanelOpen(false);
  }, []);

  return {
    history,
    isPanelOpen,
    addRecord,
    deleteRecord,
    clearAll,
    togglePanel,
    closePanel
  };
}
