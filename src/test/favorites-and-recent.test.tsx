import { render, screen, fireEvent, within } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import App from '../App';

function getListContainer() {
  return document.querySelector('.function-list')!;
}

describe('Favorites', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('toggles favorite on and off via list heart button', () => {
    render(<App />);
    const heartButtons = screen.getAllByTitle('收藏');
    // Click first heart to favorite
    fireEvent.click(heartButtons[0]);
    // Button should now show '取消收藏'
    expect(screen.getAllByTitle('取消收藏').length).toBeGreaterThanOrEqual(1);

    // Click again to un-favorite
    fireEvent.click(screen.getAllByTitle('取消收藏')[0]);
    // Should be back to all '收藏'
    expect(screen.queryByTitle('取消收藏')).toBeNull();
  });

  it('syncs favorite state between list and detail panel', () => {
    render(<App />);
    // Click a function card to open detail
    const cards = screen.getAllByText('SUM');
    fireEvent.click(cards[0]);

    // Favorite via the detail panel heart
    const detailHeart = screen.getAllByTitle('收藏');
    // The last '收藏' button belongs to the detail panel
    fireEvent.click(detailHeart[detailHeart.length - 1]);

    // Both list and detail should now show '取消收藏'
    const unfavButtons = screen.getAllByTitle('取消收藏');
    expect(unfavButtons.length).toBe(2); // one in list, one in detail
  });

  it('persists favorites to localStorage', () => {
    render(<App />);
    const heartButtons = screen.getAllByTitle('收藏');
    fireEvent.click(heartButtons[0]);

    const stored = JSON.parse(localStorage.getItem('excel-helper-favorites')!);
    expect(stored).toContain('sum');
  });

  it('shows favorites in the favorites tab', () => {
    render(<App />);
    // Favorite SUM
    fireEvent.click(screen.getAllByTitle('收藏')[0]);
    // Switch to favorites tab
    fireEvent.click(screen.getByText('收藏', { selector: 'button.function-tab' }));
    // SUM should appear
    expect(screen.getByText('SUM')).toBeInTheDocument();
  });

  it('shows empty message when favorites tab is empty', () => {
    render(<App />);
    fireEvent.click(screen.getByText('收藏', { selector: 'button.function-tab' }));
    expect(screen.getByText('还没有收藏的函数')).toBeInTheDocument();
    expect(screen.getByText('点击心形图标添加收藏')).toBeInTheDocument();
  });
});

describe('Recent views', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('records a function on click and shows it in the recent tab', () => {
    render(<App />);
    // Click SUM card
    fireEvent.click(screen.getAllByText('SUM')[0]);
    // Switch to recent tab
    fireEvent.click(screen.getByText('最近', { selector: 'button.function-tab' }));
    const list = within(getListContainer() as HTMLElement);
    expect(list.getByText('SUM')).toBeInTheDocument();
  });

  it('deduplicates: clicking same function moves it to front, no duplicates', () => {
    render(<App />);
    // Click SUM, then AVERAGE, then SUM again
    fireEvent.click(screen.getAllByText('SUM')[0]);
    fireEvent.click(screen.getByText('AVERAGE'));
    fireEvent.click(screen.getAllByText('SUM')[0]);

    // Switch to recent tab
    fireEvent.click(screen.getByText('最近', { selector: 'button.function-tab' }));

    const stored: string[] = JSON.parse(localStorage.getItem('excel-helper-recent')!);
    // SUM should be first (most recent), AVERAGE second — no duplicates
    expect(stored[0]).toBe('sum');
    expect(stored[1]).toBe('average');
    expect(stored.length).toBe(2);
  });

  it('truncates recent list to 10 items max', () => {
    // Pre-seed localStorage with 10 items
    const tenIds = ['sum', 'average', 'if', 'vlookup', 'count', 'max', 'min', 'countif', 'sumif', 'concatenate'];
    localStorage.setItem('excel-helper-recent', JSON.stringify(tenIds));

    render(<App />);
    // Clicking SUM (already in list) should just move to front — still 10
    fireEvent.click(screen.getAllByText('SUM')[0]);

    const stored: string[] = JSON.parse(localStorage.getItem('excel-helper-recent')!);
    expect(stored.length).toBe(10);
    expect(stored[0]).toBe('sum');

    // All 10 ids should still be present (reordered, not truncated)
    for (const id of tenIds) {
      expect(stored).toContain(id);
    }
  });

  it('shows empty message when recent tab is empty', () => {
    render(<App />);
    fireEvent.click(screen.getByText('最近', { selector: 'button.function-tab' }));
    expect(screen.getByText('还没有查看记录')).toBeInTheDocument();
    expect(screen.getByText('点击函数开始学习吧')).toBeInTheDocument();
  });

  it('persists recent views to localStorage', () => {
    render(<App />);
    fireEvent.click(screen.getAllByText('SUM')[0]);
    const stored = JSON.parse(localStorage.getItem('excel-helper-recent')!);
    expect(stored).toContain('sum');
  });
});

describe('Search filtering applies to all tabs', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('filters recent tab by search query', () => {
    render(<App />);
    // View SUM and AVERAGE to add them to recent
    fireEvent.click(screen.getAllByText('SUM')[0]);
    fireEvent.click(screen.getByText('AVERAGE'));

    // Type search query that only matches SUM
    const searchInput = screen.getByPlaceholderText(/搜索/i);
    fireEvent.change(searchInput, { target: { value: 'SUM' } });

    // Switch to recent tab
    fireEvent.click(screen.getByText('最近', { selector: 'button.function-tab' }));

    // Scope to list container to avoid detail panel interference
    const list = within(getListContainer() as HTMLElement);
    expect(list.getByText('SUM')).toBeInTheDocument();
    expect(list.queryByText('AVERAGE')).toBeNull();
  });

  it('filters favorites tab by search query', () => {
    render(<App />);
    // Favorite SUM and AVERAGE
    const hearts = screen.getAllByTitle('收藏');
    fireEvent.click(hearts[0]); // SUM
    fireEvent.click(hearts[1]); // AVERAGE

    // Search for AVERAGE
    const searchInput = screen.getByPlaceholderText(/搜索/i);
    fireEvent.change(searchInput, { target: { value: 'AVERAGE' } });

    // Switch to favorites tab
    fireEvent.click(screen.getByText('收藏', { selector: 'button.function-tab' }));

    expect(screen.getByText('AVERAGE')).toBeInTheDocument();
    expect(screen.queryByText('SUM')).toBeNull();
  });
});
