import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import FunctionList from './FunctionList'
import { ExcelFunction } from '../types'

const mockFunctions: ExcelFunction[] = [
  {
    id: 'sum',
    name: 'SUM',
    category: '数学与三角函数',
    description: '计算一组数值的总和',
    syntax: 'SUM(number1, [number2], ...)',
    parameters: [],
    examples: [],
  },
  {
    id: 'average',
    name: 'AVERAGE',
    category: '统计函数',
    description: '计算一组数值的平均值',
    syntax: 'AVERAGE(number1, [number2], ...)',
    parameters: [],
    examples: [],
  },
]

describe('FunctionList', () => {
  it('renders function list correctly', () => {
    render(
      <FunctionList
        functions={mockFunctions}
        selectedFunction={null}
        onSelectFunction={vi.fn()}
        favorites={[]}
        onToggleFavorite={vi.fn()}
      />
    )

    expect(screen.getByText('SUM')).toBeInTheDocument()
    expect(screen.getByText('AVERAGE')).toBeInTheDocument()
    expect(screen.getByText('计算一组数值的总和')).toBeInTheDocument()
    expect(screen.getByText('2 个函数')).toBeInTheDocument()
  })

  it('renders empty state when no functions', () => {
    render(
      <FunctionList
        functions={[]}
        selectedFunction={null}
        onSelectFunction={vi.fn()}
        favorites={[]}
        onToggleFavorite={vi.fn()}
      />
    )

    expect(screen.getByText('没有找到匹配的函数')).toBeInTheDocument()
  })

  it('calls onSelectFunction when clicking a function item', () => {
    const onSelectFunction = vi.fn()
    render(
      <FunctionList
        functions={mockFunctions}
        selectedFunction={null}
        onSelectFunction={onSelectFunction}
        favorites={[]}
        onToggleFavorite={vi.fn()}
      />
    )

    fireEvent.click(screen.getByText('SUM'))
    expect(onSelectFunction).toHaveBeenCalledWith(mockFunctions[0])
  })

  it('shows favorite button for each function', () => {
    render(
      <FunctionList
        functions={mockFunctions}
        selectedFunction={null}
        onSelectFunction={vi.fn()}
        favorites={[]}
        onToggleFavorite={vi.fn()}
      />
    )

    const favoriteButtons = screen.getAllByTitle('收藏')
    expect(favoriteButtons).toHaveLength(2)
  })

  it('shows filled star for favorited functions', () => {
    render(
      <FunctionList
        functions={mockFunctions}
        selectedFunction={null}
        onSelectFunction={vi.fn()}
        favorites={['sum']}
        onToggleFavorite={vi.fn()}
      />
    )

    expect(screen.getByTitle('取消收藏')).toBeInTheDocument()
    expect(screen.getByTitle('收藏')).toBeInTheDocument()
  })

  it('calls onToggleFavorite when clicking favorite button', () => {
    const onToggleFavorite = vi.fn()
    render(
      <FunctionList
        functions={mockFunctions}
        selectedFunction={null}
        onSelectFunction={vi.fn()}
        favorites={[]}
        onToggleFavorite={onToggleFavorite}
      />
    )

    const favoriteButton = screen.getAllByTitle('收藏')[0]
    fireEvent.click(favoriteButton)
    expect(onToggleFavorite).toHaveBeenCalledWith('sum')
  })

  it('does not call onSelectFunction when clicking favorite button', () => {
    const onSelectFunction = vi.fn()
    const onToggleFavorite = vi.fn()
    render(
      <FunctionList
        functions={mockFunctions}
        selectedFunction={null}
        onSelectFunction={onSelectFunction}
        favorites={[]}
        onToggleFavorite={onToggleFavorite}
      />
    )

    const favoriteButton = screen.getAllByTitle('收藏')[0]
    fireEvent.click(favoriteButton)
    expect(onToggleFavorite).toHaveBeenCalled()
    expect(onSelectFunction).not.toHaveBeenCalled()
  })
})
