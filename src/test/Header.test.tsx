import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Header from '../components/Header';

describe('Header', () => {
  const mockOnSearchChange = vi.fn();
  const mockOnCategoryChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render title and description', () => {
    render(
      <Header
        searchQuery=""
        onSearchChange={mockOnSearchChange}
        selectedCategory="all"
        onCategoryChange={mockOnCategoryChange}
        favoritesCount={0}
      />
    );

    expect(screen.getByText('📊 Excel函数学习助手')).toBeInTheDocument();
    expect(screen.getByText('轻松学会Excel函数，从小白到高手')).toBeInTheDocument();
  });

  it('should render search input', () => {
    render(
      <Header
        searchQuery=""
        onSearchChange={mockOnSearchChange}
        selectedCategory="all"
        onCategoryChange={mockOnCategoryChange}
        favoritesCount={0}
      />
    );

    const searchInput = screen.getByPlaceholderText('搜索函数名称或描述...');
    expect(searchInput).toBeInTheDocument();
  });

  it('should call onSearchChange when typing in search', () => {
    render(
      <Header
        searchQuery=""
        onSearchChange={mockOnSearchChange}
        selectedCategory="all"
        onCategoryChange={mockOnCategoryChange}
        favoritesCount={0}
      />
    );

    const searchInput = screen.getByPlaceholderText('搜索函数名称或描述...');
    fireEvent.change(searchInput, { target: { value: 'sum' } });

    expect(mockOnSearchChange).toHaveBeenCalledWith('sum');
  });

  it('should display search query value', () => {
    render(
      <Header
        searchQuery="vlookup"
        onSearchChange={mockOnSearchChange}
        selectedCategory="all"
        onCategoryChange={mockOnCategoryChange}
        favoritesCount={0}
      />
    );

    const searchInput = screen.getByPlaceholderText('搜索函数名称或描述...') as HTMLInputElement;
    expect(searchInput.value).toBe('vlookup');
  });

  it('should render favorites button with count', () => {
    render(
      <Header
        searchQuery=""
        onSearchChange={mockOnSearchChange}
        selectedCategory="all"
        onCategoryChange={mockOnCategoryChange}
        favoritesCount={5}
      />
    );

    expect(screen.getByText('我的收藏')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('should not show count when favorites is 0', () => {
    render(
      <Header
        searchQuery=""
        onSearchChange={mockOnSearchChange}
        selectedCategory="all"
        onCategoryChange={mockOnCategoryChange}
        favoritesCount={0}
      />
    );

    expect(screen.getByText('我的收藏')).toBeInTheDocument();
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  it('should call onCategoryChange when clicking favorites button', () => {
    render(
      <Header
        searchQuery=""
        onSearchChange={mockOnSearchChange}
        selectedCategory="all"
        onCategoryChange={mockOnCategoryChange}
        favoritesCount={3}
      />
    );

    fireEvent.click(screen.getByText('我的收藏'));
    expect(mockOnCategoryChange).toHaveBeenCalledWith('favorites');
  });

  it('should highlight favorites button when selected', () => {
    render(
      <Header
        searchQuery=""
        onSearchChange={mockOnSearchChange}
        selectedCategory="favorites"
        onCategoryChange={mockOnCategoryChange}
        favoritesCount={3}
      />
    );

    const favoritesBtn = screen.getByText('我的收藏').closest('button');
    expect(favoritesBtn).toHaveClass('active');
  });

  it('should render all category buttons', () => {
    render(
      <Header
        searchQuery=""
        onSearchChange={mockOnSearchChange}
        selectedCategory="all"
        onCategoryChange={mockOnCategoryChange}
        favoritesCount={0}
      />
    );

    expect(screen.getByText('全部')).toBeInTheDocument();
    expect(screen.getByText('数学与三角函数')).toBeInTheDocument();
    expect(screen.getByText('统计函数')).toBeInTheDocument();
    expect(screen.getByText('逻辑函数')).toBeInTheDocument();
    expect(screen.getByText('查找与引用')).toBeInTheDocument();
    expect(screen.getByText('文本函数')).toBeInTheDocument();
  });

  it('should highlight selected category', () => {
    render(
      <Header
        searchQuery=""
        onSearchChange={mockOnSearchChange}
        selectedCategory="数学与三角函数"
        onCategoryChange={mockOnCategoryChange}
        favoritesCount={0}
      />
    );

    const categoryBtn = screen.getByText('数学与三角函数').closest('button');
    expect(categoryBtn).toHaveClass('active');
  });

  it('should call onCategoryChange when clicking a category', () => {
    render(
      <Header
        searchQuery=""
        onSearchChange={mockOnSearchChange}
        selectedCategory="all"
        onCategoryChange={mockOnCategoryChange}
        favoritesCount={0}
      />
    );

    fireEvent.click(screen.getByText('统计函数'));
    expect(mockOnCategoryChange).toHaveBeenCalledWith('统计函数');
  });
});
