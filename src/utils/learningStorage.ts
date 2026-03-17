import { LearningProgressData, FunctionLearningData, LearningStatus } from '../types';

const STORAGE_KEY = 'excel_helper_learning_progress';
export const LEARNING_DATA_UPDATED_EVENT = 'learning-data-updated';

const notifyDataUpdated = () => {
  window.dispatchEvent(new CustomEvent(LEARNING_DATA_UPDATED_EVENT));
};

export const getDefaultLearningData = (): FunctionLearningData => ({
  status: 'not_started',
  notes: '',
  lastUpdated: Date.now(),
});

export const getLearningProgress = (): LearningProgressData => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Failed to load learning progress:', error);
    return {};
  }
};

export const saveLearningProgress = (data: LearningProgressData): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    notifyDataUpdated();
  } catch (error) {
    console.error('Failed to save learning progress:', error);
  }
};

export const getFunctionLearningData = (functionId: string): FunctionLearningData => {
  const progress = getLearningProgress();
  return progress[functionId] || getDefaultLearningData();
};

export const updateFunctionStatus = (functionId: string, status: LearningStatus): void => {
  const progress = getLearningProgress();
  progress[functionId] = {
    ...(progress[functionId] || getDefaultLearningData()),
    status,
    lastUpdated: Date.now(),
  };
  saveLearningProgress(progress);
};

export const updateFunctionNotes = (functionId: string, notes: string): void => {
  const progress = getLearningProgress();
  progress[functionId] = {
    ...(progress[functionId] || getDefaultLearningData()),
    notes,
    lastUpdated: Date.now(),
  };
  saveLearningProgress(progress);
};

export const deleteFunctionLearningData = (functionId: string): void => {
  const progress = getLearningProgress();
  delete progress[functionId];
  saveLearningProgress(progress);
};

export const exportLearningData = (): string => {
  const progress = getLearningProgress();
  return JSON.stringify(progress, null, 2);
};

export const importLearningData = (jsonData: string): boolean => {
  try {
    const data = JSON.parse(jsonData);
    saveLearningProgress(data);
    return true;
  } catch (error) {
    console.error('Failed to import learning data:', error);
    return false;
  }
};

export const clearAllLearningData = (): void => {
  localStorage.removeItem(STORAGE_KEY);
  notifyDataUpdated();
};
