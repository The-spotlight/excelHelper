import { ExcelFunction } from '../types';

export interface HistoryRecord {
  functionId: string;
  functionName: string;
  category: string;
  viewedAt: number;
}

const STORAGE_KEY = 'excel_function_history';
const MAX_HISTORY_ITEMS = 20;

export function getHistory(): HistoryRecord[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function addToHistory(func: ExcelFunction): void {
  try {
    const history = getHistory();
    const existingIndex = history.findIndex(item => item.functionId === func.id);
    
    const newRecord: HistoryRecord = {
      functionId: func.id,
      functionName: func.name,
      category: func.category,
      viewedAt: Date.now(),
    };
    
    if (existingIndex !== -1) {
      history.splice(existingIndex, 1);
    }
    
    history.unshift(newRecord);
    
    const trimmedHistory = history.slice(0, MAX_HISTORY_ITEMS);
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmedHistory));
  } catch {
    // 静默处理存储错误
  }
}

export function removeFromHistory(functionId: string): void {
  try {
    const history = getHistory();
    const filtered = history.filter(item => item.functionId !== functionId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch {
    // 静默处理存储错误
  }
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // 静默处理存储错误
  }
}

export function getCategoryColor(category: string): string {
  const colorMap: Record<string, string> = {
    '统计函数': '#4CAF50',
    '逻辑函数': '#2196F3',
    '文本函数': '#FF9800',
    '日期时间函数': '#9C27B0',
    '查找引用函数': '#F44336',
    '数学函数': '#00BCD4',
    '财务函数': '#795548',
    '信息函数': '#607D8B',
  };
  return colorMap[category] || '#666666';
}
