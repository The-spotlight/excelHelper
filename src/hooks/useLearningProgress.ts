import { useState, useEffect, useCallback } from 'react';
import { 
  LearningStatus, 
  LearningNote, 
  FunctionProgress, 
  LearningData, 
  OverallProgress,
  CategoryProgress 
} from '../types';
import { excelFunctions, categories } from '../data/functions';

const STORAGE_KEY = 'excel-helper-learning-progress';
const DATA_VERSION = '1.0';

function loadProgress(): Record<string, FunctionProgress> {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data: LearningData = JSON.parse(stored);
      return data.progress || {};
    }
  } catch (error) {
    console.error('Failed to load learning progress:', error);
  }
  return {};
}

function saveProgress(progress: Record<string, FunctionProgress>): void {
  try {
    const data: LearningData = {
      version: DATA_VERSION,
      exportedAt: Date.now(),
      progress
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save learning progress:', error);
  }
}

export function useLearningProgress() {
  const [progress, setProgress] = useState<Record<string, FunctionProgress>>(loadProgress);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const getStatus = useCallback((functionId: string): LearningStatus => {
    return progress[functionId]?.status || 'unlearned';
  }, [progress]);

  const setStatus = useCallback((functionId: string, status: LearningStatus) => {
    setProgress(prev => ({
      ...prev,
      [functionId]: {
        ...prev[functionId],
        functionId,
        status,
        lastUpdated: Date.now(),
        notes: prev[functionId]?.notes || []
      }
    }));
  }, []);

  const getNotes = useCallback((functionId: string): LearningNote[] => {
    return progress[functionId]?.notes || [];
  }, [progress]);

  const addNote = useCallback((functionId: string, content: string) => {
    const newNote: LearningNote = {
      id: `note-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      functionId,
      content,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    setProgress(prev => ({
      ...prev,
      [functionId]: {
        ...prev[functionId],
        functionId,
        status: prev[functionId]?.status || 'unlearned',
        lastUpdated: Date.now(),
        notes: [...(prev[functionId]?.notes || []), newNote]
      }
    }));
  }, []);

  const updateNote = useCallback((functionId: string, noteId: string, content: string) => {
    setProgress(prev => {
      const existing = prev[functionId];
      if (!existing) return prev;

      return {
        ...prev,
        [functionId]: {
          ...existing,
          lastUpdated: Date.now(),
          notes: existing.notes.map(note =>
            note.id === noteId
              ? { ...note, content, updatedAt: Date.now() }
              : note
          )
        }
      };
    });
  }, []);

  const deleteNote = useCallback((functionId: string, noteId: string) => {
    setProgress(prev => {
      const existing = prev[functionId];
      if (!existing) return prev;

      return {
        ...prev,
        [functionId]: {
          ...existing,
          lastUpdated: Date.now(),
          notes: existing.notes.filter(note => note.id !== noteId)
        }
      };
    });
  }, []);

  const getOverallProgress = useCallback((): OverallProgress => {
    const categoryMap = new Map<string, { total: number; mastered: number; learning: number; unlearned: number }>();

    categories.forEach(cat => {
      if (cat.id !== 'all') {
        categoryMap.set(cat.id, { total: 0, mastered: 0, learning: 0, unlearned: 0 });
      }
    });

    let total = 0;
    let mastered = 0;
    let learning = 0;
    let unlearned = 0;

    excelFunctions.forEach(func => {
      total++;
      const status = progress[func.id]?.status || 'unlearned';
      
      if (status === 'mastered') mastered++;
      else if (status === 'learning') learning++;
      else unlearned++;

      const catProgress = categoryMap.get(func.category);
      if (catProgress) {
        catProgress.total++;
        if (status === 'mastered') catProgress.mastered++;
        else if (status === 'learning') catProgress.learning++;
        else catProgress.unlearned++;
      }
    });

    const categoryProgress: CategoryProgress[] = [];
    categoryMap.forEach((value, key) => {
      const cat = categories.find(c => c.id === key);
      if (cat && value.total > 0) {
        categoryProgress.push({
          categoryId: key,
          categoryName: cat.name,
          total: value.total,
          learned: value.mastered,
          learning: value.learning,
          unlearned: value.unlearned,
          percentage: Math.round((value.mastered / value.total) * 100)
        });
      }
    });

    return {
      total,
      mastered,
      learning,
      unlearned,
      percentage: total > 0 ? Math.round((mastered / total) * 100) : 0,
      categoryProgress
    };
  }, [progress]);

  const getRecommendation = useCallback((): string | null => {
    const currentCategoryFunctions = excelFunctions.filter(
      func => progress[func.id]?.status === 'learning'
    );

    if (currentCategoryFunctions.length > 0) {
      const currentCategory = currentCategoryFunctions[0].category;
      const sameCategoryUnlearned = excelFunctions.find(
        func => func.category === currentCategory && 
        (!progress[func.id] || progress[func.id].status === 'unlearned')
      );
      if (sameCategoryUnlearned) {
        return sameCategoryUnlearned.id;
      }
    }

    const unlearnedFunctions = excelFunctions.filter(
      func => !progress[func.id] || progress[func.id].status === 'unlearned'
    );

    if (unlearnedFunctions.length > 0) {
      return unlearnedFunctions[0].id;
    }

    const learningFunctions = excelFunctions.filter(
      func => progress[func.id]?.status === 'learning'
    );

    if (learningFunctions.length > 0) {
      return null;
    }

    return null;
  }, [progress]);

  const exportData = useCallback((): string => {
    const data: LearningData = {
      version: DATA_VERSION,
      exportedAt: Date.now(),
      progress
    };
    return JSON.stringify(data, null, 2);
  }, [progress]);

  const importData = useCallback((jsonString: string): boolean => {
    try {
      const data: LearningData = JSON.parse(jsonString);
      if (data.progress && typeof data.progress === 'object') {
        setProgress(data.progress);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to import data:', error);
      return false;
    }
  }, []);

  const resetProgress = useCallback(() => {
    setProgress({});
  }, []);

  return {
    progress,
    getStatus,
    setStatus,
    getNotes,
    addNote,
    updateNote,
    deleteNote,
    getOverallProgress,
    getRecommendation,
    exportData,
    importData,
    resetProgress
  };
}
