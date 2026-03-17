/// <reference types="vitest/globals" />

import {
  getDefaultLearningData,
  getLearningProgress,
  saveLearningProgress,
  getFunctionLearningData,
  updateFunctionStatus,
  updateFunctionNotes,
  deleteFunctionLearningData,
  exportLearningData,
  importLearningData,
  clearAllLearningData
} from './learningStorage';

const mockLocalStorage = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value.toString();
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    })
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage
});

describe('learningStorage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockLocalStorage.clear();
  });

  describe('getDefaultLearningData', () => {
    it('should return default learning data with not_started status', () => {
      const result = getDefaultLearningData();
      expect(result.status).toBe('not_started');
      expect(result.notes).toBe('');
      expect(typeof result.lastUpdated).toBe('number');
    });
  });

  describe('getLearningProgress', () => {
    it('should return empty object when no data in localStorage', () => {
      const result = getLearningProgress();
      expect(result).toEqual({});
    });

    it('should return parsed data from localStorage', () => {
      const testData = { sum: { status: 'mastered' as const, notes: 'test', lastUpdated: 123 } };
      mockLocalStorage.setItem('excel_helper_learning_progress', JSON.stringify(testData));
      const result = getLearningProgress();
      expect(result).toEqual(testData);
    });
  });

  describe('saveLearningProgress', () => {
    it('should save data to localStorage', () => {
      const testData = { sum: { status: 'in_progress' as const, notes: '', lastUpdated: 123 } };
      saveLearningProgress(testData);
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
        'excel_helper_learning_progress',
        JSON.stringify(testData)
      );
    });

    it('should dispatch event when saving', () => {
      const eventSpy = vi.spyOn(window, 'dispatchEvent');
      saveLearningProgress({});
      expect(eventSpy).toHaveBeenCalled();
    });
  });

  describe('getFunctionLearningData', () => {
    it('should return default data when function not found', () => {
      const result = getFunctionLearningData('nonexistent');
      expect(result.status).toBe('not_started');
    });

    it('should return saved data for existing function', () => {
      const testData = { sum: { status: 'mastered', notes: 'good', lastUpdated: 123 } };
      mockLocalStorage.setItem('excel_helper_learning_progress', JSON.stringify(testData));
      const result = getFunctionLearningData('sum');
      expect(result.status).toBe('mastered');
      expect(result.notes).toBe('good');
    });
  });

  describe('updateFunctionStatus', () => {
    it('should update function status', () => {
      updateFunctionStatus('sum', 'mastered');
      const result = getFunctionLearningData('sum');
      expect(result.status).toBe('mastered');
    });
  });

  describe('updateFunctionNotes', () => {
    it('should update function notes', () => {
      updateFunctionNotes('sum', 'This is a note');
      const result = getFunctionLearningData('sum');
      expect(result.notes).toBe('This is a note');
    });
  });

  describe('deleteFunctionLearningData', () => {
    it('should delete function data', () => {
      updateFunctionStatus('sum', 'mastered');
      deleteFunctionLearningData('sum');
      const result = getFunctionLearningData('sum');
      expect(result.status).toBe('not_started');
    });
  });

  describe('exportLearningData', () => {
    it('should return JSON string', () => {
      const testData = { sum: { status: 'mastered' as const, notes: '', lastUpdated: 123 } };
      saveLearningProgress(testData);
      const result = exportLearningData();
      expect(typeof result).toBe('string');
      expect(JSON.parse(result)).toEqual(testData);
    });
  });

  describe('importLearningData', () => {
    it('should import valid JSON data', () => {
      const testData = { sum: { status: 'mastered' as const, notes: 'imported', lastUpdated: 123 } };
      const result = importLearningData(JSON.stringify(testData));
      expect(result).toBe(true);
      expect(getFunctionLearningData('sum').status).toBe('mastered');
    });

    it('should return false for invalid JSON', () => {
      const result = importLearningData('invalid json');
      expect(result).toBe(false);
    });
  });

  describe('clearAllLearningData', () => {
    it('should remove all learning data', () => {
      updateFunctionStatus('sum', 'mastered');
      clearAllLearningData();
      expect(getLearningProgress()).toEqual({});
    });
  });
});
