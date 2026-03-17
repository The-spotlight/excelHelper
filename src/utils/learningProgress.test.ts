import { describe, it, expect, vi, beforeEach } from 'vitest'
import { LearningProgressManager, getStatusColor, getStatusText, getStatusIcon } from './learningProgress'
import { LearningStatus } from '../types'

describe('LearningProgressManager', () => {
  let manager: LearningProgressManager

  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.getItem = vi.fn().mockReturnValue(null)
    manager = new LearningProgressManager()
  })

  describe('getProgress', () => {
    it('should return default progress for new function', () => {
      const progress = manager.getProgress('sum')
      expect(progress).toEqual({
        functionId: 'sum',
        status: 'not-started',
        notes: '',
        lastUpdated: 0,
      })
    })

    it('should return saved progress for existing function', () => {
      const savedData = {
        progress: {
          sum: {
            functionId: 'sum',
            status: 'mastered' as LearningStatus,
            notes: 'Test note',
            lastUpdated: 1234567890,
          },
        },
      }
      localStorage.getItem = vi.fn().mockReturnValue(JSON.stringify(savedData))
      manager = new LearningProgressManager()

      const progress = manager.getProgress('sum')
      expect(progress.status).toBe('mastered')
      expect(progress.notes).toBe('Test note')
    })
  })

  describe('updateStatus', () => {
    it('should update function status', () => {
      manager.updateStatus('sum', 'learning')
      const progress = manager.getProgress('sum')
      expect(progress.status).toBe('learning')
      expect(progress.lastUpdated).toBeGreaterThan(0)
    })

    it('should save to localStorage when updating status', () => {
      manager.updateStatus('sum', 'mastered')
      expect(localStorage.setItem).toHaveBeenCalled()
      const calls = vi.mocked(localStorage.setItem).mock.calls
      const savedData = JSON.parse(calls[0][1])
      expect(savedData.progress.sum.status).toBe('mastered')
    })

    it('should update lastStudyTime when status changes', () => {
      manager.updateStatus('sum', 'learning')
      const calls = vi.mocked(localStorage.setItem).mock.calls
      const savedData = JSON.parse(calls[0][1])
      expect(savedData.lastStudyTime).toBeGreaterThan(0)
    })
  })

  describe('updateNotes', () => {
    it('should update function notes', () => {
      manager.updateNotes('sum', 'My learning notes')
      const progress = manager.getProgress('sum')
      expect(progress.notes).toBe('My learning notes')
    })

    it('should preserve existing status when updating notes', () => {
      manager.updateStatus('sum', 'mastered')
      manager.updateNotes('sum', 'New notes')
      const progress = manager.getProgress('sum')
      expect(progress.status).toBe('mastered')
      expect(progress.notes).toBe('New notes')
    })
  })

  describe('getOverallProgress', () => {
    it('should return correct initial progress', () => {
      const progress = manager.getOverallProgress()
      expect(progress.total).toBe(10)
      expect(progress.mastered).toBe(0)
      expect(progress.learning).toBe(0)
      expect(progress.notStarted).toBe(10)
      expect(progress.percentage).toBe(0)
    })

    it('should calculate percentage correctly', () => {
      manager.updateStatus('sum', 'mastered')
      manager.updateStatus('average', 'mastered')
      manager.updateStatus('if', 'learning')

      const progress = manager.getOverallProgress()
      expect(progress.mastered).toBe(2)
      expect(progress.learning).toBe(1)
      expect(progress.notStarted).toBe(7)
      expect(progress.percentage).toBe(20)
    })

    it('should include category progress', () => {
      const progress = manager.getOverallProgress()
      expect(progress.categoryProgress.length).toBeGreaterThan(0)
      expect(progress.categoryProgress[0]).toHaveProperty('categoryId')
      expect(progress.categoryProgress[0]).toHaveProperty('percentage')
    })
  })

  describe('getRecommendedFunction', () => {
    it('should recommend a function when none are started', () => {
      const recommendation = manager.getRecommendedFunction()
      expect(recommendation).not.toBeNull()
      expect(recommendation?.func).toBeDefined()
      expect(recommendation?.reason).toBeDefined()
    })

    it('should recommend same category function when learning', () => {
      manager.updateStatus('sum', 'learning')
      const recommendation = manager.getRecommendedFunction()
      expect(recommendation).not.toBeNull()
    })

    it('should return null when all functions are mastered', () => {
      const allFunctions = ['sum', 'average', 'if', 'vlookup', 'count', 'max', 'min', 'countif', 'sumif', 'concatenate']
      allFunctions.forEach(id => {
        manager.updateStatus(id, 'mastered')
      })
      const recommendation = manager.getRecommendedFunction()
      expect(recommendation).toBeNull()
    })
  })

  describe('exportData', () => {
    it('should return JSON string of all data', () => {
      manager.updateStatus('sum', 'mastered')
      manager.updateNotes('sum', 'Test note')

      const exported = manager.exportData()
      const parsed = JSON.parse(exported)
      expect(parsed.progress.sum.status).toBe('mastered')
      expect(parsed.progress.sum.notes).toBe('Test note')
    })
  })

  describe('importData', () => {
    it('should import valid data', () => {
      const importData = JSON.stringify({
        progress: {
          sum: {
            functionId: 'sum',
            status: 'mastered',
            notes: 'Imported note',
            lastUpdated: 1234567890,
          },
        },
      })

      const result = manager.importData(importData)
      expect(result).toBe(true)

      const progress = manager.getProgress('sum')
      expect(progress.status).toBe('mastered')
      expect(progress.notes).toBe('Imported note')
    })

    it('should reject invalid data', () => {
      const result = manager.importData('invalid json')
      expect(result).toBe(false)
    })

    it('should reject data without progress property', () => {
      const result = manager.importData(JSON.stringify({ other: 'data' }))
      expect(result).toBe(false)
    })
  })

  describe('resetProgress', () => {
    it('should clear all progress', () => {
      manager.updateStatus('sum', 'mastered')
      manager.updateNotes('sum', 'Notes')

      manager.resetProgress()

      const progress = manager.getProgress('sum')
      expect(progress.status).toBe('not-started')
      expect(progress.notes).toBe('')
    })
  })
})

describe('Helper functions', () => {
  describe('getStatusColor', () => {
    it('should return correct colors', () => {
      expect(getStatusColor('not-started')).toBe('#9ca3af')
      expect(getStatusColor('learning')).toBe('#f59e0b')
      expect(getStatusColor('mastered')).toBe('#10b981')
    })
  })

  describe('getStatusText', () => {
    it('should return correct text', () => {
      expect(getStatusText('not-started')).toBe('未学习')
      expect(getStatusText('learning')).toBe('学习中')
      expect(getStatusText('mastered')).toBe('已掌握')
    })
  })

  describe('getStatusIcon', () => {
    it('should return correct icons', () => {
      expect(getStatusIcon('not-started')).toBe('⭕')
      expect(getStatusIcon('learning')).toBe('📖')
      expect(getStatusIcon('mastered')).toBe('✅')
    })
  })
})
