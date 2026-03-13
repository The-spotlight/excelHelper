import { HistoryRecord } from '../types';

const STORAGE_KEY = 'excel-function-history';
export const MAX_HISTORY = 20;

/**
 * 类型守卫：验证对象是否为有效的HistoryRecord
 */
function isHistoryRecord(obj: unknown): obj is HistoryRecord {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'functionId' in obj &&
    'functionName' in obj &&
    'category' in obj &&
    'viewedAt' in obj &&
    typeof (obj as HistoryRecord).functionId === 'string' &&
    typeof (obj as HistoryRecord).functionName === 'string' &&
    typeof (obj as HistoryRecord).category === 'string' &&
    typeof (obj as HistoryRecord).viewedAt === 'number'
  );
}

/**
 * 从localStorage获取历史记录
 * 包含类型验证和错误处理
 */
export function getHistory(): HistoryRecord[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];
    
    // 只保留有效的历史记录
    return parsed.filter(isHistoryRecord);
  } catch (error) {
    console.warn('Failed to read history from localStorage:', error);
    return [];
  }
}

/**
 * 保存历史记录到localStorage
 */
export function saveHistory(history: HistoryRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch (error) {
    console.warn('Failed to save history to localStorage:', error);
  }
}

/**
 * 添加函数到历史记录
 * - 自动去重（同一函数只保留最新记录）
 * - 限制最大记录数
 * - 按时间倒序排列
 */
export function addToHistory(
  functionId: string, 
  functionName: string, 
  category: string
): HistoryRecord[] {
  if (!functionId || !functionName || !category) {
    console.warn('Invalid parameters for addToHistory');
    return getHistory();
  }

  const history = getHistory();
  const now = Date.now();
  
  // 移除已存在的相同函数记录
  const filteredHistory = history.filter(item => item.functionId !== functionId);
  
  // 创建新记录
  const newRecord: HistoryRecord = {
    functionId: functionId.trim(),
    functionName: functionName.trim(),
    category: category.trim(),
    viewedAt: now
  };
  
  // 添加到开头并限制数量
  const newHistory = [newRecord, ...filteredHistory].slice(0, MAX_HISTORY);
  saveHistory(newHistory);
  
  return newHistory;
}

/**
 * 从历史记录中删除指定函数
 */
export function removeFromHistory(functionId: string): HistoryRecord[] {
  if (!functionId) return getHistory();
  
  const history = getHistory();
  const newHistory = history.filter(item => item.functionId !== functionId);
  saveHistory(newHistory);
  return newHistory;
}

/**
 * 清空所有历史记录
 */
export function clearHistory(): HistoryRecord[] {
  saveHistory([]);
  return [];
}

/**
 * 格式化时间显示
 * 提取为独立工具函数，便于测试和复用
 */
export function formatViewTime(timestamp: number): string {
  if (typeof timestamp !== 'number' || timestamp <= 0) {
    return '未知时间';
  }

  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  
  // 小于1分钟
  if (diff < 60000) {
    return '刚刚';
  }
  // 小于1小时
  if (diff < 3600000) {
    return `${Math.floor(diff / 60000)}分钟前`;
  }
  // 小于24小时
  if (diff < 86400000) {
    return `${Math.floor(diff / 3600000)}小时前`;
  }
  // 显示日期
  return date.toLocaleDateString('zh-CN', { 
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}
