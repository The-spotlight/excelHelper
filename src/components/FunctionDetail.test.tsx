import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import FunctionDetail from './FunctionDetail'
import { learningManager } from '../utils/learningProgress'
import { ExcelFunction } from '../types'

// Mock learningManager
vi.mock('../utils/learningProgress', () => ({
  learningManager: {
    getProgress: vi.fn(),
    updateStatus: vi.fn(),
    updateNotes: vi.fn(),
  },
}))

describe('FunctionDetail', () => {
  const mockFunc: ExcelFunction = {
    id: 'sum',
    name: 'SUM',
    category: '数学与三角函数',
    description: '计算一组数值的总和',
    syntax: 'SUM(number1, [number2], ...)',
    parameters: [
      { name: 'number1', type: '必需', required: true, description: '要相加的第一个数字' },
    ],
    examples: [
      { description: '示例1', formula: '=SUM(1,2,3)', result: 6, explanation: '求和' },
    ],
    tips: ['技巧1'],
  }

  const mockOnClose = vi.fn()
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

  it('should render empty state when no function is selected', () => {
    render(<FunctionDetail function={null} onClose={mockOnClose} />)
    expect(screen.getByText('👈 选择一个函数开始学习')).toBeInTheDocument()
  })

  it('should render function details correctly', () => {
    render(<FunctionDetail function={mockFunc} onClose={mockOnClose} />)
    expect(screen.getByText('SUM')).toBeInTheDocument()
    expect(screen.getByText('数学与三角函数')).toBeInTheDocument()
    expect(screen.getByText('计算一组数值的总和')).toBeInTheDocument()
  })

  it('should display learning status section', () => {
    render(<FunctionDetail function={mockFunc} onClose={mockOnClose} />)
    expect(screen.getByText('📚 学习状态')).toBeInTheDocument()
    expect(screen.getByText('未学习')).toBeInTheDocument()
    expect(screen.getByText('学习中')).toBeInTheDocument()
    expect(screen.getByText('已掌握')).toBeInTheDocument()
  })

  it('should call updateStatus when status button is clicked', () => {
    render(
      <FunctionDetail
        function={mockFunc}
        onClose={mockOnClose}
        onProgressUpdate={mockOnProgressUpdate}
      />
    )

    const learningBtn = screen.getByText('学习中').closest('button')
    if (learningBtn) {
      fireEvent.click(learningBtn)
    }

    expect(learningManager.updateStatus).toHaveBeenCalledWith('sum', 'learning')
    expect(mockOnProgressUpdate).toHaveBeenCalled()
  })

  it('should show active state for current status', () => {
    vi.mocked(learningManager.getProgress).mockReturnValue({
      functionId: 'sum',
      status: 'learning',
      notes: '',
      lastUpdated: Date.now(),
    })

    render(<FunctionDetail function={mockFunc} onClose={mockOnClose} />)

    const learningBtn = screen.getByText('学习中').closest('button')
    expect(learningBtn).toHaveClass('active')
  })

  it('should display notes section', () => {
    render(<FunctionDetail function={mockFunc} onClose={mockOnClose} />)
    expect(screen.getByText('📝 学习笔记')).toBeInTheDocument()
    expect(screen.getByText('还没有笔记，点击右上角添加笔记')).toBeInTheDocument()
  })

  it('should show add note button when no notes exist', () => {
    render(<FunctionDetail function={mockFunc} onClose={mockOnClose} />)
    expect(screen.getByText('添加')).toBeInTheDocument()
  })

  it('should enter edit mode when add button is clicked', () => {
    render(<FunctionDetail function={mockFunc} onClose={mockOnClose} />)

    const addBtn = screen.getByText('添加')
    fireEvent.click(addBtn)

    expect(screen.getByPlaceholderText('记录你的学习心得、使用技巧、常见错误...')).toBeInTheDocument()
    expect(screen.getByText('保存')).toBeInTheDocument()
    expect(screen.getByText('取消')).toBeInTheDocument()
  })

  it('should save notes when save button is clicked', () => {
    render(
      <FunctionDetail
        function={mockFunc}
        onClose={mockOnClose}
        onProgressUpdate={mockOnProgressUpdate}
      />
    )

    // Enter edit mode
    fireEvent.click(screen.getByText('添加'))

    // Type notes
    const textarea = screen.getByPlaceholderText('记录你的学习心得、使用技巧、常见错误...')
    fireEvent.change(textarea, { target: { value: 'My test notes' } })

    // Save
    fireEvent.click(screen.getByText('保存'))

    expect(learningManager.updateNotes).toHaveBeenCalledWith('sum', 'My test notes')
    expect(mockOnProgressUpdate).toHaveBeenCalled()
  })

  it('should cancel edit mode when cancel button is clicked', () => {
    render(<FunctionDetail function={mockFunc} onClose={mockOnClose} />)

    // Enter edit mode
    fireEvent.click(screen.getByText('添加'))

    // Type something
    const textarea = screen.getByPlaceholderText('记录你的学习心得、使用技巧、常见错误...')
    fireEvent.change(textarea, { target: { value: 'Draft notes' } })

    // Cancel
    fireEvent.click(screen.getByText('取消'))

    // Should be back to empty state
    expect(screen.getByText('还没有笔记，点击右上角添加笔记')).toBeInTheDocument()
  })

  it('should display existing notes', () => {
    vi.mocked(learningManager.getProgress).mockReturnValue({
      functionId: 'sum',
      status: 'mastered',
      notes: 'Existing notes content',
      lastUpdated: Date.now(),
    })

    render(<FunctionDetail function={mockFunc} onClose={mockOnClose} />)
    expect(screen.getByText('Existing notes content')).toBeInTheDocument()
    expect(screen.getByText('编辑')).toBeInTheDocument()
  })

  it('should show delete button when notes exist', () => {
    vi.mocked(learningManager.getProgress).mockReturnValue({
      functionId: 'sum',
      status: 'mastered',
      notes: 'Existing notes',
      lastUpdated: Date.now(),
    })

    render(<FunctionDetail function={mockFunc} onClose={mockOnClose} />)
    expect(screen.getByTitle('删除笔记')).toBeInTheDocument()
  })

  it('should delete notes when delete button is clicked', () => {
    vi.mocked(learningManager.getProgress).mockReturnValue({
      functionId: 'sum',
      status: 'mastered',
      notes: 'Existing notes',
      lastUpdated: Date.now(),
    })

    render(
      <FunctionDetail
        function={mockFunc}
        onClose={mockOnClose}
        onProgressUpdate={mockOnProgressUpdate}
      />
    )

    fireEvent.click(screen.getByTitle('删除笔记'))

    expect(learningManager.updateNotes).toHaveBeenCalledWith('sum', '')
    expect(mockOnProgressUpdate).toHaveBeenCalled()
  })

  it('should call onClose when close button is clicked', () => {
    render(<FunctionDetail function={mockFunc} onClose={mockOnClose} />)

    const closeBtn = screen.getByRole('button', { name: '' })
    fireEvent.click(closeBtn)

    expect(mockOnClose).toHaveBeenCalled()
  })

  it('should copy syntax to clipboard', async () => {
    render(<FunctionDetail function={mockFunc} onClose={mockOnClose} />)

    const copyBtn = screen.getByTitle('复制语法')
    fireEvent.click(copyBtn)

    await waitFor(() => {
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(mockFunc.syntax)
    })
  })

  it('should display parameters section', () => {
    render(<FunctionDetail function={mockFunc} onClose={mockOnClose} />)
    expect(screen.getByText('🔧 参数说明')).toBeInTheDocument()
    expect(screen.getByText('number1')).toBeInTheDocument()
    expect(screen.getByText('要相加的第一个数字')).toBeInTheDocument()
  })

  it('should display examples section', () => {
    render(<FunctionDetail function={mockFunc} onClose={mockOnClose} />)
    expect(screen.getByText('💡 示例演示')).toBeInTheDocument()
    expect(screen.getByText('示例1')).toBeInTheDocument()
  })

  it('should display tips section when tips exist', () => {
    render(<FunctionDetail function={mockFunc} onClose={mockOnClose} />)
    expect(screen.getByText('💡 使用技巧')).toBeInTheDocument()
    expect(screen.getByText('技巧1')).toBeInTheDocument()
  })

  it('should not display tips section when no tips exist', () => {
    const funcWithoutTips = { ...mockFunc, tips: undefined }
    render(<FunctionDetail function={funcWithoutTips} onClose={mockOnClose} />)
    expect(screen.queryByText('💡 使用技巧')).not.toBeInTheDocument()
  })
})
