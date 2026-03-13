import { HistoryItem } from '../types';

const HISTORY_KEY = 'excel_function_history';
const MAX_HISTORY_ITEMS = 20;

export const getHistory = (): HistoryItem[] => {
  try {
    const data = localStorage.getItem(HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const addToHistory = (item: Omit<HistoryItem, 'viewedAt'>): HistoryItem[] => {
  const history = getHistory();
  const existingIndex = history.findIndex(h => h.functionId === item.functionId);
  
  if (existingIndex !== -1) {
    history.splice(existingIndex, 1);
  }
  
  const newItem: HistoryItem = {
    ...item,
    viewedAt: Date.now()
  };
  
  history.unshift(newItem);
  
  const trimmedHistory = history.slice(0, MAX_HISTORY_ITEMS);
  
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmedHistory));
  } catch (e) {
    console.error('Failed to save history:', e);
  }
  
  return trimmedHistory;
};

export const removeFromHistory = (functionId: string): HistoryItem[] => {
  const history = getHistory();
  const filteredHistory = history.filter(h => h.functionId !== functionId);
  
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(filteredHistory));
  } catch (e) {
    console.error('Failed to save history:', e);
  }
  
  return filteredHistory;
};

export const clearHistory = (): void => {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (e) {
    console.error('Failed to clear history:', e);
  }
};

export const formatViewedTime = (timestamp: number): string => {
  const now = Date.now();
  const diff = now - timestamp;
  
  if (diff < 60000) {
    return '刚刚';
  } else if (diff < 3600000) {
    return `${Math.floor(diff / 60000)}分钟前`;
  } else if (diff < 86400000) {
    return `${Math.floor(diff / 3600000)}小时前`;
  } else {
    const date = new Date(timestamp);
    return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
  }
};
