import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import ProgressPanel from './ProgressPanel'
import { learningManager } from '../utils/learningProgress'

// Mock learningManager
vi.mock('../utils/learningProgress', () => ({
  learningManager: {
    getOverallProgress: vi.fn(),
    getRecommendedFunction: vi.fn(),
    exportData: vi.fn(),
    importData: vi.fn(),
    resetProgress: vi.fn(),
  },
}))

describe('ProgressPanel', () => {
  const mockOnSelectFunction = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    // Default mock return values
    vi.mocked(learningManager.getOverallProgress).mockReturnValue({
      total: 10,
      mastered: 3,
      learning: 2,
      notStarted: 5,
      percentage: 30,
      categoryProgress: [
        {
          categoryId: '数学与三角函数',
          categoryName: '数学与三角函数',
          total: 4,
          mastered: 2,
          learning: 1,
          notStarted: 1,
          percentage: 50,
        },
      ],
    })
  })

  it('should render progress panel with title', () => {
    render(<ProgressPanel onSelectFunction={mockOnSelectFunction} />)
    expect(screen.getByText('学习进度')).toBeInTheDocument()
  })

  it('should display overall progress percentage', () => {
    render(<ProgressPanel onSelectFunction={mockOnSelectFunction} />)
    expect(screen.getByText('30%')).toBeInTheDocument()
    expect(screen.getByText('已完成')).toBeInTheDocument()
  })

  it('should display correct statistics', () => {
    render(<ProgressPanel onSelectFunction={mockOnSelectFunction} />)
    expect(screen.getByText('3')).toBeInTheDocument() // mastered
    expect(screen.getByText('已掌握')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument() // learning
    expect(screen.getByText('学习中')).toBeInTheDocument()
    expect(screen.getByText('5')).toBeInTheDocument() // not started
    expect(screen.getByText('未学习')).toBeInTheDocument()
  })

  it('should display category progress', () => {
    render(<ProgressPanel onSelectFunction={mockOnSelectFunction} />)
    expect(screen.getByText('分类进度')).toBeInTheDocument()
    expect(screen.getByText('数学与三角函数')).toBeInTheDocument()
    expect(screen.getByText('50%')).toBeInTheDocument()
  })

  it('should show recommendation when available', () => {
    vi.mocked(learningManager.getRecommendedFunction).mockReturnValue({
      func: {
        id: 'sum',
        name: 'SUM',
        category: '数学与三角函数',
        description: '求和函数',
        syntax: 'SUM(number1, [number2], ...)',
        parameters: [],
        examples: [],
      },
      reason: '继续学习「数学与三角函数」分类中的函数',
    })

    render(<ProgressPanel onSelectFunction={mockOnSelectFunction} />)
    expect(screen.getByText('学习推荐')).toBeInTheDocument()
    expect(screen.getByText('SUM')).toBeInTheDocument()
    expect(screen.getByText('继续学习「数学与三角函数」分类中的函数')).toBeInTheDocument()
  })

  it('should call onSelectFunction when recommendation is clicked', () => {
    vi.mocked(learningManager.getRecommendedFunction).mockReturnValue({
      func: {
        id: 'sum',
        name: 'SUM',
        category: '数学与三角函数',
        description: '求和函数',
        syntax: 'SUM(number1, [number2], ...)',
        parameters: [],
        examples: [],
      },
      reason: '推荐原因',
    })

    render(<ProgressPanel onSelectFunction={mockOnSelectFunction} />)
    const recommendationCard = screen.getByText('SUM').closest('.recommendation-card')
    if (recommendationCard) {
      fireEvent.click(recommendationCard)
    }
    expect(mockOnSelectFunction).toHaveBeenCalledWith('sum')
  })

  it('should export data when export button is clicked', () => {
    const mockExportData = JSON.stringify({ progress: {} })
    vi.mocked(learningManager.exportData).mockReturnValue(mockExportData)

    render(<ProgressPanel onSelectFunction={mockOnSelectFunction} />)
    const exportBtn = screen.getByTitle('导出进度')
    fireEvent.click(exportBtn)

    expect(learningManager.exportData).toHaveBeenCalled()
  })

  it('should show import dialog when import button is clicked', () => {
    render(<ProgressPanel onSelectFunction={mockOnSelectFunction} />)
    const importBtn = screen.getByTitle('导入进度')
    fireEvent.click(importBtn)

    expect(screen.getByText('导入学习进度')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('粘贴JSON数据...')).toBeInTheDocument()
  })

  it('should import data successfully', async () => {
    vi.mocked(learningManager.importData).mockReturnValue(true)

    render(<ProgressPanel onSelectFunction={mockOnSelectFunction} />)

    // Open import dialog
    fireEvent.click(screen.getByTitle('导入进度'))

    // Enter valid JSON
    const textarea = screen.getByPlaceholderText('粘贴JSON数据...')
    fireEvent.change(textarea, { target: { value: '{"progress": {}}' } })

    // Click import button
    const importButton = screen.getByText('导入')
    fireEvent.click(importButton)

    await waitFor(() => {
      expect(learningManager.importData).toHaveBeenCalledWith('{"progress": {}}')
    })
  })

  it('should show error for invalid import data', async () => {
    vi.mocked(learningManager.importData).mockReturnValue(false)

    render(<ProgressPanel onSelectFunction={mockOnSelectFunction} />)

    // Open import dialog
    fireEvent.click(screen.getByTitle('导入进度'))

    // Enter invalid JSON
    const textarea = screen.getByPlaceholderText('粘贴JSON数据...')
    fireEvent.change(textarea, { target: { value: 'invalid json' } })

    // Click import button
    const importButton = screen.getByText('导入')
    fireEvent.click(importButton)

    await waitFor(() => {
      expect(screen.getByText('导入失败，请检查数据格式')).toBeInTheDocument()
    })
  })

  it('should show error for empty import data', async () => {
    render(<ProgressPanel onSelectFunction={mockOnSelectFunction} />)

    // Open import dialog
    fireEvent.click(screen.getByTitle('导入进度'))

    // Click import button without entering data
    const importButton = screen.getByText('导入')
    fireEvent.click(importButton)

    await waitFor(() => {
      expect(screen.getByText('请输入导入数据')).toBeInTheDocument()
    })
  })

  it('should reset progress when reset button is clicked', () => {
    render(<ProgressPanel onSelectFunction={mockOnSelectFunction} />)
    const resetBtn = screen.getByTitle('重置进度')
    fireEvent.click(resetBtn)

    expect(learningManager.resetProgress).toHaveBeenCalled()
  })

  it('should close import dialog when cancel is clicked', () => {
    render(<ProgressPanel onSelectFunction={mockOnSelectFunction} />)

    // Open import dialog
    fireEvent.click(screen.getByTitle('导入进度'))
    expect(screen.getByText('导入学习进度')).toBeInTheDocument()

    // Click cancel
    fireEvent.click(screen.getByText('取消'))

    // Dialog should be closed
    expect(screen.queryByText('导入学习进度')).not.toBeInTheDocument()
  })
})
