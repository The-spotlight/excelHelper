import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import HistoryPanel from './HistoryPanel'
import * as historyStorage from '../utils/historyStorage'
import type { HistoryRecord } from '../utils/historyStorage'

// Mock historyStorage模块
vi.mock('../utils/historyStorage', () => ({
  getHistory: vi.fn(),
  removeFromHistory: vi.fn(),
  clearHistory: vi.fn(),
  getCategoryColor: vi.fn((category: string) => {
    const colors: Record<string, string> = {
      '统计函数': '#4CAF50',
      '逻辑函数': '#2196F3',
    }
    return colors[category] || '#666666'
  }),
}))

describe('HistoryPanel', () => {
  const mockOnSelectFunction = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(historyStorage.getHistory).mockReturnValue([])
  })

  it('应该渲染历史按钮', () => {
    render(<HistoryPanel onSelectFunction={mockOnSelectFunction} />)
    
    const button = screen.getByTitle('浏览历史')
    expect(button).toBeInTheDocument()
  })

  it('应该显示历史记录数量徽章', () => {
    const mockHistory: HistoryRecord[] = [
      { functionId: 'sum', functionName: 'SUM', category: '统计函数', viewedAt: Date.now() },
      { functionId: 'average', functionName: 'AVERAGE', category: '统计函数', viewedAt: Date.now() },
    ]
    vi.mocked(historyStorage.getHistory).mockReturnValue(mockHistory)

    render(<HistoryPanel onSelectFunction={mockOnSelectFunction} />)
    
    const button = screen.getByTitle('浏览历史')
    fireEvent.click(button)

    const badge = screen.getByText('2')
    expect(badge).toBeInTheDocument()
  })

  it('点击按钮应该打开历史面板', () => {
    render(<HistoryPanel onSelectFunction={mockOnSelectFunction} />)
    
    const button = screen.getByTitle('浏览历史')
    fireEvent.click(button)

    expect(screen.getByText('浏览历史')).toBeInTheDocument()
  })

  it('应该显示空状态当没有历史记录', () => {
    vi.mocked(historyStorage.getHistory).mockReturnValue([])

    render(<HistoryPanel onSelectFunction={mockOnSelectFunction} />)
    
    const button = screen.getByTitle('浏览历史')
    fireEvent.click(button)

    expect(screen.getByText('暂无浏览记录')).toBeInTheDocument()
    expect(screen.getByText('查看函数后将自动记录')).toBeInTheDocument()
  })

  it('应该显示历史记录列表', () => {
    const mockHistory: HistoryRecord[] = [
      { functionId: 'sum', functionName: 'SUM', category: '统计函数', viewedAt: Date.now() },
      { functionId: 'average', functionName: 'AVERAGE', category: '逻辑函数', viewedAt: Date.now() - 60000 },
    ]
    vi.mocked(historyStorage.getHistory).mockReturnValue(mockHistory)

    render(<HistoryPanel onSelectFunction={mockOnSelectFunction} />)
    
    const button = screen.getByTitle('浏览历史')
    fireEvent.click(button)

    expect(screen.getByText('SUM')).toBeInTheDocument()
    expect(screen.getByText('AVERAGE')).toBeInTheDocument()
    expect(screen.getByText('统计函数')).toBeInTheDocument()
    expect(screen.getByText('逻辑函数')).toBeInTheDocument()
  })

  it('点击历史记录应该调用onSelectFunction并关闭面板', async () => {
    const mockHistory: HistoryRecord[] = [
      { functionId: 'sum', functionName: 'SUM', category: '统计函数', viewedAt: Date.now() },
    ]
    vi.mocked(historyStorage.getHistory).mockReturnValue(mockHistory)

    render(<HistoryPanel onSelectFunction={mockOnSelectFunction} />)
    
    const button = screen.getByTitle('浏览历史')
    fireEvent.click(button)

    const historyItem = screen.getByText('SUM')
    fireEvent.click(historyItem.closest('.history-item')!)

    expect(mockOnSelectFunction).toHaveBeenCalledWith('sum')
    
    // 面板应该关闭
    await waitFor(() => {
      expect(screen.queryByText('浏览历史')).not.toBeInTheDocument()
    })
  })

  it('点击删除按钮应该删除单条记录', () => {
    const mockHistory: HistoryRecord[] = [
      { functionId: 'sum', functionName: 'SUM', category: '统计函数', viewedAt: Date.now() },
    ]
    vi.mocked(historyStorage.getHistory).mockReturnValue(mockHistory)

    render(<HistoryPanel onSelectFunction={mockOnSelectFunction} />)
    
    const button = screen.getByTitle('浏览历史')
    fireEvent.click(button)

    const deleteButton = screen.getByTitle('删除记录')
    fireEvent.click(deleteButton)

    expect(historyStorage.removeFromHistory).toHaveBeenCalledWith('sum')
  })

  it('点击清空全部应该清空所有历史', () => {
    const mockHistory: HistoryRecord[] = [
      { functionId: 'sum', functionName: 'SUM', category: '统计函数', viewedAt: Date.now() },
    ]
    vi.mocked(historyStorage.getHistory).mockReturnValue(mockHistory)

    render(<HistoryPanel onSelectFunction={mockOnSelectFunction} />)
    
    const button = screen.getByTitle('浏览历史')
    fireEvent.click(button)

    const clearButton = screen.getByText('清空全部')
    fireEvent.click(clearButton)

    expect(historyStorage.clearHistory).toHaveBeenCalled()
  })

  it('点击外部应该关闭面板', async () => {
    render(
      <div>
        <HistoryPanel onSelectFunction={mockOnSelectFunction} />
        <div data-testid="outside">外部区域</div>
      </div>
    )
    
    const button = screen.getByTitle('浏览历史')
    fireEvent.click(button)

    expect(screen.getByText('浏览历史')).toBeInTheDocument()

    // 点击外部
    fireEvent.mouseDown(screen.getByTestId('outside'))

    await waitFor(() => {
      expect(screen.queryByText('浏览历史')).not.toBeInTheDocument()
    })
  })

  it('应该正确格式化时间显示', () => {
    const now = Date.now()
    const mockHistory: HistoryRecord[] = [
      { functionId: 'sum', functionName: 'SUM', category: '统计函数', viewedAt: now },
      { functionId: 'average', functionName: 'AVERAGE', category: '统计函数', viewedAt: now - 5 * 60000 }, // 5分钟前
      { functionId: 'max', functionName: 'MAX', category: '统计函数', viewedAt: now - 2 * 3600000 }, // 2小时前
    ]
    vi.mocked(historyStorage.getHistory).mockReturnValue(mockHistory)

    render(<HistoryPanel onSelectFunction={mockOnSelectFunction} />)
    
    const button = screen.getByTitle('浏览历史')
    fireEvent.click(button)

    expect(screen.getByText('刚刚')).toBeInTheDocument()
    expect(screen.getByText('5分钟前')).toBeInTheDocument()
    expect(screen.getByText('2小时前')).toBeInTheDocument()
  })
})
