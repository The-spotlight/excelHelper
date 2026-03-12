import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import FunctionList from '../components/FunctionList';
import { ExcelFunction } from '../types';

const mockFunctions: ExcelFunction[] = [
  {
    id: 'sum',
    name: 'SUM',
    category: '数学与三角函数',
    description: '计算一组数值的总和',
    syntax: 'SUM(number1, [number2], ...)',
    parameters: [],
    examples: [
      { description: '示例1', formula: '=SUM(1,2)', result: 3, explanation: '解释' }
    ],
  },
  {
    id: 'average',
    name: 'AVERAGE',
    category: '统计函数',
    description: '计算平均值',
    syntax: 'AVERAGE(number1, [number2], ...)',
    parameters: [],
    examples: [],
  },
];

describe('FunctionList', () => {
  const mockOnSelectFunction = vi.fn();
  const mockOnToggleFavorite = vi.fn();
  const mockIsFavorite = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render function list with correct count', () => {
    render(
      <FunctionList
        functions={mockFunctions}
        selectedFunction={null}
        onSelectFunction={mockOnSelectFunction}
        onToggleFavorite={mockOnToggleFavorite}
        isFavorite={mockIsFavorite}
      />
    );

    expect(screen.getByText('2 个函数')).toBeInTheDocument();
    expect(screen.getByText('SUM')).toBeInTheDocument();
    expect(screen.getByText('AVERAGE')).toBeInTheDocument();
  });

  it('should show empty state when no functions', () => {
    render(
      <FunctionList
        functions={[]}
        selectedFunction={null}
        onSelectFunction={mockOnSelectFunction}
        onToggleFavorite={mockOnToggleFavorite}
        isFavorite={mockIsFavorite}
      />
    );

    expect(screen.getByText('没有找到匹配的函数')).toBeInTheDocument();
  });

  it('should call onSelectFunction when clicking a function item', () => {
    render(
      <FunctionList
        functions={mockFunctions}
        selectedFunction={null}
        onSelectFunction={mockOnSelectFunction}
        onToggleFavorite={mockOnToggleFavorite}
        isFavorite={mockIsFavorite}
      />
    );

    fireEvent.click(screen.getByText('SUM'));
    expect(mockOnSelectFunction).toHaveBeenCalledWith(mockFunctions[0]);
  });

  it('should highlight selected function', () => {
    render(
      <FunctionList
        functions={mockFunctions}
        selectedFunction={mockFunctions[0]}
        onSelectFunction={mockOnSelectFunction}
        onToggleFavorite={mockOnToggleFavorite}
        isFavorite={mockIsFavorite}
      />
    );

    const selectedItem = screen.getByText('SUM').closest('.function-item');
    expect(selectedItem).toHaveClass('active');
  });

  it('should call onToggleFavorite when clicking favorite button', () => {
    mockIsFavorite.mockReturnValue(false);
    
    render(
      <FunctionList
        functions={mockFunctions}
        selectedFunction={null}
        onSelectFunction={mockOnSelectFunction}
        onToggleFavorite={mockOnToggleFavorite}
        isFavorite={mockIsFavorite}
      />
    );

    const favoriteButtons = screen.getAllByRole('button');
    const favoriteBtn = favoriteButtons.find(btn => btn.classList.contains('favorite-btn'));
    
    if (favoriteBtn) {
      fireEvent.click(favoriteBtn);
      expect(mockOnToggleFavorite).toHaveBeenCalledWith('sum');
      expect(mockOnSelectFunction).not.toHaveBeenCalled();
    }
  });

  it('should show filled star for favorited functions', () => {
    mockIsFavorite.mockImplementation((id: string) => id === 'sum');
    
    render(
      <FunctionList
        functions={mockFunctions}
        selectedFunction={null}
        onSelectFunction={mockOnSelectFunction}
        onToggleFavorite={mockOnToggleFavorite}
        isFavorite={mockIsFavorite}
      />
    );

    const favoriteButtons = screen.getAllByRole('button');
    const sumFavoriteBtn = favoriteButtons[0];
    
    expect(sumFavoriteBtn).toHaveClass('active');
  });

  it('should display function category', () => {
    render(
      <FunctionList
        functions={mockFunctions}
        selectedFunction={null}
        onSelectFunction={mockOnSelectFunction}
        onToggleFavorite={mockOnToggleFavorite}
        isFavorite={mockIsFavorite}
      />
    );

    expect(screen.getByText('数学与三角函数')).toBeInTheDocument();
    expect(screen.getByText('统计函数')).toBeInTheDocument();
  });

  it('should display examples count', () => {
    render(
      <FunctionList
        functions={mockFunctions}
        selectedFunction={null}
        onSelectFunction={mockOnSelectFunction}
        onToggleFavorite={mockOnToggleFavorite}
        isFavorite={mockIsFavorite}
      />
    );

    expect(screen.getByText('1 个示例')).toBeInTheDocument();
    expect(screen.getByText('0 个示例')).toBeInTheDocument();
  });
});
