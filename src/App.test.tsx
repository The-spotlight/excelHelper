import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

describe('App integration tests', () => {
  it('renders main app components', () => {
    render(<App />);
    
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByText(/Excel函数学习助手/)).toBeInTheDocument();
    expect(screen.getByText('函数列表')).toBeInTheDocument();
  });

  it('renders all excel functions initially', () => {
    render(<App />);
    
    expect(screen.getByText(/10 个函数/)).toBeInTheDocument();
    expect(screen.getAllByText(/SUM/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/AVERAGE/).length).toBeGreaterThan(0);
  });

  it('filters functions by search query', async () => {
    const user = userEvent.setup();
    render(<App />);
    
    const searchInput = screen.getByPlaceholderText('搜索函数名称或描述...');
    await user.type(searchInput, 'sum');
    
    expect(screen.getByText(/2 个函数/)).toBeInTheDocument();
  });

  it('filters functions by category', async () => {
    const user = userEvent.setup();
    render(<App />);
    
    const mathCategoryBtn = screen.getByRole('button', { name: /数学与三角函数/ });
    await user.click(mathCategoryBtn);
    
    expect(screen.getByText(/4 个函数/)).toBeInTheDocument();
  });

  it('shows function details when clicking a function', async () => {
    const user = userEvent.setup();
    render(<App />);
    
    const functionItems = screen.getAllByRole('heading', { level: 3 });
    const sumFunction = functionItems.find(el => el.textContent === 'SUM');
    expect(sumFunction).toBeInTheDocument();
    if (sumFunction) {
      await user.click(sumFunction);
    }
    
    expect(screen.getByText(/语法/)).toBeInTheDocument();
    expect(screen.getByText(/参数说明/)).toBeInTheDocument();
    expect(screen.getByText(/示例演示/)).toBeInTheDocument();
  });
});
