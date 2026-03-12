import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import App from '../App';

describe('App - Favorites Integration', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should render the application', () => {
    render(<App />);
    
    expect(screen.getByText('📊 Excel函数学习助手')).toBeInTheDocument();
    expect(screen.getByText('函数列表')).toBeInTheDocument();
  });

  it('should add function to favorites when clicking star button', async () => {
    render(<App />);
    
    const favoriteButtons = screen.getAllByRole('button').filter(
      btn => btn.classList.contains('favorite-btn')
    );
    
    fireEvent.click(favoriteButtons[0]);
    
    await waitFor(() => {
      expect(favoriteButtons[0]).toHaveClass('active');
    });
  });

  it('should show favorites count in header after adding favorite', async () => {
    render(<App />);
    
    const favoriteButtons = screen.getAllByRole('button').filter(
      btn => btn.classList.contains('favorite-btn')
    );
    
    fireEvent.click(favoriteButtons[0]);
    
    await waitFor(() => {
      expect(screen.getByText('1')).toBeInTheDocument();
    });
  });

  it('should filter to show only favorites when clicking my favorites', async () => {
    render(<App />);
    
    const favoriteButtons = screen.getAllByRole('button').filter(
      btn => btn.classList.contains('favorite-btn')
    );
    
    fireEvent.click(favoriteButtons[0]);
    fireEvent.click(favoriteButtons[1]);
    
    fireEvent.click(screen.getByText('我的收藏'));
    
    await waitFor(() => {
      expect(screen.getByText('2 个函数')).toBeInTheDocument();
    });
  });

  it('should persist favorites after re-render', async () => {
    localStorage.setItem('excel-helper-favorites', JSON.stringify(['sum']));
    
    render(<App />);
    
    await waitFor(() => {
      expect(screen.getByText('1')).toBeInTheDocument();
    });
  });

  it('should remove function from favorites when clicking star again', async () => {
    render(<App />);
    
    const favoriteButtons = screen.getAllByRole('button').filter(
      btn => btn.classList.contains('favorite-btn')
    );
    
    fireEvent.click(favoriteButtons[0]);
    
    await waitFor(() => {
      expect(favoriteButtons[0]).toHaveClass('active');
    });
    
    fireEvent.click(favoriteButtons[0]);
    
    await waitFor(() => {
      expect(favoriteButtons[0]).not.toHaveClass('active');
    });
  });

  it('should search functions correctly', () => {
    render(<App />);
    
    const searchInput = screen.getByPlaceholderText('搜索函数名称或描述...');
    fireEvent.change(searchInput, { target: { value: 'SUM' } });
    
    expect(screen.getByText('SUM')).toBeInTheDocument();
  });

  it('should filter by category', () => {
    render(<App />);
    
    const header = screen.getByRole('banner');
    const categoryBtn = within(header).getByText('统计函数');
    fireEvent.click(categoryBtn);
    
    expect(screen.getByText('AVERAGE')).toBeInTheDocument();
    expect(screen.getByText('COUNT')).toBeInTheDocument();
  });

  it('should show empty state when no favorites', () => {
    render(<App />);
    
    fireEvent.click(screen.getByText('我的收藏'));
    
    expect(screen.getByText('没有找到匹配的函数')).toBeInTheDocument();
  });
});
