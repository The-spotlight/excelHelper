import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  getHistory,
  addToHistory,
  removeFromHistory,
  clearHistory,
  getCategoryColor,
  type HistoryRecord,
} from './historyStorage'
import type { ExcelFunction } from '../types'

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key]
    }),
    clear: vi.fn(() => {
      store = {}
    }),
    _getStore: () => store,
  }
})()

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
})

describe('historyStorage', () => {
  beforeEach(() => {
    localStorageMock.clear()
    vi.clearAllMocks()
  })

  const mockFunction: ExcelFunction = {
    id: 'sum',
    name: 'SUM',
    category: '数学与三角函数',
    description: '计算总和',
    syntax: 'SUM(number1, [number2], ...)',
    parameters: [],
    examples: [],
  }

  const mockFunction2: ExcelFunction = {
    id: 'average',
    name: 'AVERAGE',
    category: '统计函数',
    description: '计算平均值',
    syntax: 'AVERAGE(number1, [number2], ...)',
    parameters: [],
    examples: [],
  }

  describe('getHistory', () => {
    it('应该返回空数组当localStorage为空', () => {
      const history = getHistory()
      expect(history).toEqual([])
    })

    it('应该返回解析后的历史记录', () => {
      const mockHistory: HistoryRecord[] = [
        {
          functionId: 'sum',
          functionName: 'SUM',
          category: '数学与三角函数',
          viewedAt: Date.now(),
        },
      ]
      localStorageMock.setItem('excel_function_history', JSON.stringify(mockHistory))

      const history = getHistory()
      expect(history).toEqual(mockHistory)
    })

    it('应该返回空数组当localStorage数据无效', () => {
      localStorageMock.setItem('excel_function_history', 'invalid json')

      const history = getHistory()
      expect(history).toEqual([])
    })
  })

  describe('addToHistory', () => {
    it('应该添加新记录到历史', () => {
      addToHistory(mockFunction)

      const history = getHistory()
      expect(history).toHaveLength(1)
      expect(history[0].functionId).toBe('sum')
      expect(history[0].functionName).toBe('SUM')
      expect(history[0].category).toBe('数学与三角函数')
      expect(history[0].viewedAt).toBeGreaterThan(0)
    })

    it('应该更新已存在记录的时间而不是重复添加', () => {
      const initialTime = Date.now() - 1000
      const initialHistory: HistoryRecord[] = [
        {
          functionId: 'sum',
          functionName: 'SUM',
          category: '数学与三角函数',
          viewedAt: initialTime,
        },
      ]
      localStorageMock.setItem('excel_function_history', JSON.stringify(initialHistory))

      // 等待一小段时间确保时间不同
      const beforeAdd = Date.now()
      addToHistory(mockFunction)

      const history = getHistory()
      expect(history).toHaveLength(1)
      expect(history[0].viewedAt).toBeGreaterThanOrEqual(beforeAdd)
    })

    it('应该将新记录添加到最前面', () => {
      addToHistory(mockFunction)
      addToHistory(mockFunction2)

      const history = getHistory()
      expect(history).toHaveLength(2)
      expect(history[0].functionId).toBe('average')
      expect(history[1].functionId).toBe('sum')
    })

    it('应该限制历史记录最多20条', () => {
      // 添加25条记录
      for (let i = 0; i < 25; i++) {
        addToHistory({
          ...mockFunction,
          id: `func${i}`,
          name: `FUNC${i}`,
        })
      }

      const history = getHistory()
      expect(history).toHaveLength(20)
      // 最新的记录应该在最前面
      expect(history[0].functionId).toBe('func24')
    })

    it('应该静默处理localStorage错误', () => {
      localStorageMock.setItem.mockImplementationOnce(() => {
        throw new Error('Storage error')
      })

      expect(() => addToHistory(mockFunction)).not.toThrow()
    })
  })

  describe('removeFromHistory', () => {
    it('应该删除指定记录', () => {
      addToHistory(mockFunction)
      addToHistory(mockFunction2)

      removeFromHistory('sum')

      const history = getHistory()
      expect(history).toHaveLength(1)
      expect(history[0].functionId).toBe('average')
    })

    it('应该静默处理不存在的记录', () => {
      addToHistory(mockFunction)

      removeFromHistory('non-existent')

      const history = getHistory()
      expect(history).toHaveLength(1)
    })

    it('应该静默处理localStorage错误', () => {
      localStorageMock.getItem.mockImplementationOnce(() => {
        throw new Error('Storage error')
      })

      expect(() => removeFromHistory('sum')).not.toThrow()
    })
  })

  describe('clearHistory', () => {
    it('应该清空所有历史记录', () => {
      addToHistory(mockFunction)
      addToHistory(mockFunction2)

      clearHistory()

      const history = getHistory()
      expect(history).toEqual([])
    })

    it('应该静默处理localStorage错误', () => {
      localStorageMock.removeItem.mockImplementationOnce(() => {
        throw new Error('Storage error')
      })

      expect(() => clearHistory()).not.toThrow()
    })
  })

  describe('getCategoryColor', () => {
    it('应该返回正确的分类颜色', () => {
      expect(getCategoryColor('统计函数')).toBe('#4CAF50')
      expect(getCategoryColor('逻辑函数')).toBe('#2196F3')
      expect(getCategoryColor('文本函数')).toBe('#FF9800')
      expect(getCategoryColor('日期时间函数')).toBe('#9C27B0')
      expect(getCategoryColor('查找引用函数')).toBe('#F44336')
      expect(getCategoryColor('数学函数')).toBe('#00BCD4')
      expect(getCategoryColor('财务函数')).toBe('#795548')
      expect(getCategoryColor('信息函数')).toBe('#607D8B')
    })

    it('应该返回默认颜色对于未知分类', () => {
      expect(getCategoryColor('未知分类')).toBe('#666666')
    })
  })
})
