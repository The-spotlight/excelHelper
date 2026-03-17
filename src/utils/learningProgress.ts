import { LearningData, FunctionProgress, LearningStatus, OverallProgress, CategoryProgress, RecommendedFunction } from '../types';
import { excelFunctions, categories } from '../data/functions';

const STORAGE_KEY = 'excel-learning-progress';

export class LearningProgressManager {
  private data: LearningData;

  constructor() {
    this.data = this.loadFromStorage();
  }

  private loadFromStorage(): LearningData {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load learning progress:', error);
    }
    return { progress: {} };
  }

  private saveToStorage(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (error) {
      console.error('Failed to save learning progress:', error);
    }
  }

  getProgress(functionId: string): FunctionProgress {
    return this.data.progress[functionId] || {
      functionId,
      status: 'not-started',
      notes: '',
      lastUpdated: 0
    };
  }

  updateStatus(functionId: string, status: LearningStatus): void {
    const existing = this.getProgress(functionId);
    this.data.progress[functionId] = {
      ...existing,
      functionId,
      status,
      lastUpdated: Date.now()
    };
    this.data.lastStudyTime = Date.now();
    this.saveToStorage();
  }

  updateNotes(functionId: string, notes: string): void {
    const existing = this.getProgress(functionId);
    this.data.progress[functionId] = {
      ...existing,
      functionId,
      notes,
      lastUpdated: Date.now()
    };
    this.saveToStorage();
  }

  getOverallProgress(): OverallProgress {
    const total = excelFunctions.length;
    let mastered = 0;
    let learning = 0;
    let notStarted = 0;

    excelFunctions.forEach(func => {
      const progress = this.getProgress(func.id);
      switch (progress.status) {
        case 'mastered':
          mastered++;
          break;
        case 'learning':
          learning++;
          break;
        default:
          notStarted++;
      }
    });

    const percentage = total > 0 ? Math.round((mastered / total) * 100) : 0;

    const categoryProgress = this.getCategoryProgress();

    return {
      total,
      mastered,
      learning,
      notStarted,
      percentage,
      categoryProgress
    };
  }

  private getCategoryProgress(): CategoryProgress[] {
    const categoryMap = new Map<string, { total: number; mastered: number; learning: number; notStarted: number }>();

    excelFunctions.forEach(func => {
      const current = categoryMap.get(func.category) || { total: 0, mastered: 0, learning: 0, notStarted: 0 };
      current.total++;

      const progress = this.getProgress(func.id);
      switch (progress.status) {
        case 'mastered':
          current.mastered++;
          break;
        case 'learning':
          current.learning++;
          break;
        default:
          current.notStarted++;
      }

      categoryMap.set(func.category, current);
    });

    return Array.from(categoryMap.entries()).map(([categoryId, stats]) => {
      const category = categories.find(c => c.id === categoryId);
      return {
        categoryId,
        categoryName: category?.name || categoryId,
        total: stats.total,
        mastered: stats.mastered,
        learning: stats.learning,
        notStarted: stats.notStarted,
        percentage: stats.total > 0 ? Math.round((stats.mastered / stats.total) * 100) : 0
      };
    });
  }

  getRecommendedFunction(): RecommendedFunction | null {
    const lastStudyTime = this.data.lastStudyTime;
    const recentlyStudied = lastStudyTime
      ? excelFunctions.filter(func => {
          const progress = this.getProgress(func.id);
          return progress.lastUpdated > lastStudyTime - 24 * 60 * 60 * 1000;
        })
      : [];

    const lastCategory = recentlyStudied.length > 0
      ? recentlyStudied[recentlyStudied.length - 1].category
      : null;

    if (lastCategory) {
      const sameCategoryNotStarted = excelFunctions.filter(func =>
        func.category === lastCategory &&
        this.getProgress(func.id).status === 'not-started'
      );

      if (sameCategoryNotStarted.length > 0) {
        return {
          func: sameCategoryNotStarted[0],
          reason: `继续学习「${lastCategory}」分类中的函数`
        };
      }

      const sameCategoryLearning = excelFunctions.filter(func =>
        func.category === lastCategory &&
        this.getProgress(func.id).status === 'learning'
      );

      if (sameCategoryLearning.length > 0) {
        return {
          func: sameCategoryLearning[0],
          reason: `继续完成「${lastCategory}」分类中正在学习的函数`
        };
      }
    }

    const notStarted = excelFunctions.filter(func =>
      this.getProgress(func.id).status === 'not-started'
    );

    if (notStarted.length > 0) {
      const categoriesWithNotStarted = [...new Set(notStarted.map(f => f.category))];
      const randomCategory = categoriesWithNotStarted[Math.floor(Math.random() * categoriesWithNotStarted.length)];
      const func = notStarted.find(f => f.category === randomCategory);

      if (func) {
        return {
          func,
          reason: `开始探索「${randomCategory}」分类`
        };
      }
    }

    const learning = excelFunctions.filter(func =>
      this.getProgress(func.id).status === 'learning'
    );

    if (learning.length > 0) {
      return {
        func: learning[0],
        reason: '继续完成正在学习的函数'
      };
    }

    return null;
  }

  exportData(): string {
    return JSON.stringify(this.data, null, 2);
  }

  importData(jsonData: string): boolean {
    try {
      const parsed = JSON.parse(jsonData);
      if (parsed && typeof parsed === 'object' && 'progress' in parsed) {
        this.data = parsed as LearningData;
        this.saveToStorage();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to import data:', error);
      return false;
    }
  }

  resetProgress(): void {
    this.data = { progress: {} };
    this.saveToStorage();
  }
}

export const learningManager = new LearningProgressManager();

export const getStatusColor = (status: LearningStatus): string => {
  switch (status) {
    case 'mastered':
      return '#10b981';
    case 'learning':
      return '#f59e0b';
    default:
      return '#9ca3af';
  }
};

export const getStatusText = (status: LearningStatus): string => {
  switch (status) {
    case 'mastered':
      return '已掌握';
    case 'learning':
      return '学习中';
    default:
      return '未学习';
  }
};

export const getStatusIcon = (status: LearningStatus): string => {
  switch (status) {
    case 'mastered':
      return '✅';
    case 'learning':
      return '📖';
    default:
      return '⭕';
  }
};
