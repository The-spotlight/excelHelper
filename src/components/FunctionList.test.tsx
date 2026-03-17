import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import FunctionList from './FunctionList'
import { learningManager } from '../utils/learningProgress'
import { ExcelFunction } from '../types'

// Mock learningManager
vi.mock('../utils/learningProgress', () => ({
  learningManager: {
    getProgress: vi.fn(),
    updateStatus: vi.fn(),
  },
  getStatusColor: vi.fn().mockReturnValue('#9ca3af'),
  getStatusText: vi.fn().mockReturnValue('未学习'),
  getStatusIcon: vi.fn().mockReturnValue('⭕'),
}))

describe('FunctionList', () => {
  const mockFunctions: ExcelFunction[] = [
    {
      id: 'sum',
      name: 'SUM',
      category: '数学与三角函数',
      description: '计算总和',
      syntax: 'SUM(...)',
      parameters: [],
      examples: [{ description: '示例', formula: '=SUM(1,2)', result: 3, explanation: '求和' }],
    },
    {
      id: 'average',
      name: 'AVERAGE',
      category: '统计函数',
      description: '计算平均值',
      syntax: 'AVERAGE(...)',
      parameters: [],
      examples: [],
    },
  ]

  const mockOnSelectFunction = vi.fn()
  const mockOnProgressUpdate = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(learningManager.getProgress).mockReturnValue({
      functionId: 'sum',
      status: 'not-started',
      notes: '',
      lastUpdated: 0,
    })
  })

  it('should render function list with header', () => {
    render(
      <FunctionList
        functions={mockFunctions}
        selectedFunction={null}
        onSelectFunction={mockOnSelectFunction}
      />
    )
    expect(screen.getByText('函数列表')).toBeInTheDocument()
    expect(screen.getByText('2 个函数')).toBeInTheDocument()
  })

  it('should render all functions', () => {
    render(
      <FunctionList
        functions={mockFunctions}
        selectedFunction={null}
        onSelectFunction={mockOnSelectFunction}
      />
    )
    expect(screen.getByText('SUM')).toBeInTheDocument()
    expect(screen.getByText('AVERAGE')).toBeInTheDocument()
    expect(screen.getByText('计算总和')).toBeInTheDocument()
    expect(screen.getByText('计算平均值')).toBeInTheDocument()
  })

  it('should call onSelectFunction when function is clicked', () => {
    render(
      <FunctionList
        functions={mockFunctions}
        selectedFunction={null}
        onSelectFunction={mockOnSelectFunction}
      />
    )

    const sumItem = screen.getByText('SUM').closest('.function-item')
    if (sumItem) {
      fireEvent.click(sumItem)
    }

    expect(mockOnSelectFunction).toHaveBeenCalledWith(mockFunctions[0])
  })

  it('should show active state for selected function', () => {
    render(
      <FunctionList
        functions={mockFunctions}
        selectedFunction={mockFunctions[0]}
        onSelectFunction={mockOnSelectFunction}
      />
    )

    const sumItem = screen.getByText('SUM').closest('.function-item')
    expect(sumItem).toHaveClass('active')
  })

  it('should display status badge for each function', () => {
    render(
      <FunctionList
        functions={mockFunctions}
        selectedFunction={null}
        onSelectFunction={mockOnSelectFunction}
      />
    )

    // Should have status badges
    const statusBadges = screen.getAllByTitle('点击切换学习状态')
    expect(statusBadges.length).toBe(2)
  })

  it('should toggle status when status badge is clicked', () => {
    render(
      <FunctionList
        functions={mockFunctions}
        selectedFunction={null}
        onSelectFunction={mockOnSelectFunction}
        onProgressUpdate={mockOnProgressUpdate}
      />
    )

    const statusBadge = screen.getAllByTitle('点击切换学习状态')[0]
    fireEvent.click(statusBadge)

    expect(learningManager.updateStatus).toHaveBeenCalled()
    expect(mockOnProgressUpdate).toHaveBeenCalled()
  })

  it('should show notes indicator when function has notes', () => {
    vi.mocked(learningManager.getProgress).mockImplementation((id: string) => ({
      functionId: id,
      status: 'learning',
      notes: id === 'sum' ? 'Has notes' : '',
      lastUpdated: Date.now(),
    }))

    render(
      <FunctionList
        functions={mockFunctions}
        selectedFunction={null}
        onSelectFunction={mockOnSelectFunction}
      />
    )

    // Should show notes indicator for SUM
    expect(screen.getByTitle('已有学习笔记')).toBeInTheDocument()
  })

  it('should display examples count', () => {
    render(
      <FunctionList
        functions={mockFunctions}
        selectedFunction={null}
        onSelectFunction={mockOnSelectFunction}
      />
    )

    expect(screen.getByText('1 个示例')).toBeInTheDocument()
  })

  it('should show empty state when no functions match', () => {
    render(
      <FunctionList
        functions={[]}
        selectedFunction={null}
        onSelectFunction={mockOnSelectFunction}
      />
    )

    expect(screen.getByText('没有找到匹配的函数')).toBeInTheDocument()
    expect(screen.getByText('尝试调整搜索条件或选择其他分类')).toBeInTheDocument()
  })

  it('should display category for each function', () => {
    render(
      <FunctionList
        functions={mockFunctions}
        selectedFunction={null}
        onSelectFunction={mockOnSelectFunction}
      />
    )

    expect(screen.getByText('数学与三角函数')).toBeInTheDocument()
    expect(screen.getByText('统计函数')).toBeInTheDocument()
  })

  it('should cycle through statuses when clicking badge multiple times', () => {
    render(
      <FunctionList
        functions={mockFunctions}
        selectedFunction={null}
        onSelectFunction={mockOnSelectFunction}
        onProgressUpdate={mockOnProgressUpdate}
      />
    )

    const statusBadge = screen.getAllByTitle('点击切换学习状态')[0]

    // First click: not-started -> learning
    fireEvent.click(statusBadge)
    expect(learningManager.updateStatus).toHaveBeenCalledWith('sum', 'learning')

    vi.clearAllMocks()
    vi.mocked(learningManager.getProgress).mockReturnValue({
      functionId: 'sum',
      status: 'learning',
      notes: '',
      lastUpdated: Date.now(),
    })

    // Second click: learning -> mastered
    fireEvent.click(statusBadge)
    expect(learningManager.updateStatus).toHaveBeenCalledWith('sum', 'mastered')
  })
})
