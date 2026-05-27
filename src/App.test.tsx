import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import App from './App';

describe('App integration', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders the function list with all 10 functions', () => {
    render(<App />);
    // The "全部" tab badge should show 10
    expect(screen.getByText('10')).toBeInTheDocument();
  });

  it('clicking a function records it in recent and updates badge', () => {
    render(<App />);

    // Click the SUM function card
    const sumCard = screen.getByText('SUM').closest('.function-item');
    expect(sumCard).toBeTruthy();
    fireEvent.click(sumCard!);

    // Switch to "最近" tab
    const recentTab = screen.getByText('最近');
    fireEvent.click(recentTab);

    // Empty message should NOT be present (SUM was recorded)
    expect(screen.queryByText('还没有查看记录')).not.toBeInTheDocument();

    // The recent tab badge should show 1
    const recentBadge = document.querySelectorAll('.function-tab-badge')[1];
    expect(recentBadge?.textContent?.trim()).toBe('1');
  });

  it('clicking same function twice deduplicates — recent shows only 1 entry', () => {
    render(<App />);

    const sumCard = screen.getByText('SUM').closest('.function-item');
    fireEvent.click(sumCard!);
    fireEvent.click(sumCard!);

    const recentTab = screen.getByText('最近');
    fireEvent.click(recentTab);

    const recentBadge = document.querySelectorAll('.function-tab-badge')[1];
    expect(recentBadge?.textContent?.trim()).toBe('1');
  });

  it('favoriting from the list shows heart filled and updates badge', () => {
    render(<App />);

    // Click the heart button for SUM
    const favBtn = screen.getByTestId('fav-list-sum');
    act(() => { fireEvent.click(favBtn); });

    // Heart should have "favorited" class (state synced immediately)
    expect(favBtn).toHaveClass('favorited');

    // Verify the favorite was persisted to localStorage synchronously
    const stored = JSON.parse(localStorage.getItem('excel-favorites') || '[]');
    expect(stored).toEqual(['sum']);

    // The "收藏" tab badge should now exist and show 1
    const favTabs = document.querySelectorAll('.function-tab');
    let favBadgeText: string | null = null;
    favTabs.forEach(tab => {
      if (tab.textContent?.includes('收藏')) {
        const badge = tab.querySelector('.function-tab-badge');
        favBadgeText = badge?.textContent?.trim() ?? null;
      }
    });
    expect(favBadgeText).toBe('1');
  });

  it('favoriting from detail panel syncs with list heart button', () => {
    render(<App />);

    // Select SUM to open detail panel
    const sumCard = screen.getByText('SUM').closest('.function-item');
    fireEvent.click(sumCard!);

    // Detail panel heart should start empty
    const detailFav = screen.getByTestId('fav-detail');
    expect(detailFav).not.toHaveClass('favorited');

    // Click detail heart to favorite
    fireEvent.click(detailFav);
    expect(detailFav).toHaveClass('favorited');

    // List heart should also be filled (synced)
    const listFav = screen.getByTestId('fav-list-sum');
    expect(listFav).toHaveClass('favorited');
  });

  it('unfavoriting from list removes from favorites tab', () => {
    render(<App />);

    // Favorite SUM
    const favBtn = screen.getByTestId('fav-list-sum');
    fireEvent.click(favBtn);

    // Switch to favorites tab — should show SUM
    const favTab = screen.getByText('收藏');
    fireEvent.click(favTab);
    expect(screen.queryByText('还没有收藏的函数')).not.toBeInTheDocument();

    // Unfavorite from the list
    fireEvent.click(favBtn);

    // Now favorites tab should show empty state
    expect(screen.getByText('还没有收藏的函数')).toBeInTheDocument();
  });

  it('shows empty message for favorites tab when empty', () => {
    render(<App />);

    const favTab = screen.getByText('收藏');
    fireEvent.click(favTab);

    expect(screen.getByText('还没有收藏的函数')).toBeInTheDocument();
    expect(screen.getByText('点击心形图标添加')).toBeInTheDocument();
  });

  it('shows empty message for recent tab when empty', () => {
    render(<App />);

    const recentTab = screen.getByText('最近');
    fireEvent.click(recentTab);

    expect(screen.getByText('还没有查看记录')).toBeInTheDocument();
    expect(screen.getByText('点击函数开始学习吧')).toBeInTheDocument();
  });

  it('persists favorites to localStorage', () => {
    render(<App />);

    // Favorite SUM
    fireEvent.click(screen.getByTestId('fav-list-sum'));

    // Check localStorage
    const stored = JSON.parse(localStorage.getItem('excel-favorites') || '[]');
    expect(stored).toContain('sum');
  });

  it('persists recent to localStorage', () => {
    render(<App />);

    // Click SUM
    const sumCard = screen.getByText('SUM').closest('.function-item');
    fireEvent.click(sumCard!);

    // Check localStorage
    const stored = JSON.parse(localStorage.getItem('excel-recent') || '[]');
    expect(stored[0]).toBe('sum');
  });

  it('restores favorites from localStorage on mount', () => {
    localStorage.setItem('excel-favorites', JSON.stringify(['sum', 'max']));

    render(<App />);

    // Both SUM and MAX hearts should be filled
    expect(screen.getByTestId('fav-list-sum')).toHaveClass('favorited');
    expect(screen.getByTestId('fav-list-max')).toHaveClass('favorited');

    // Favorites badge should exist and show 2
    const allBadges = document.querySelectorAll('.function-tab-badge');
    // Should have 3 badges now: all(10), favorites(2) — recent(0) is hidden
    expect(allBadges.length).toBeGreaterThanOrEqual(2);
    // Find the favorites badge by checking tab text content
    let foundFavBadge = false;
    allBadges.forEach(badge => {
      const tab = badge.closest('.function-tab');
      if (tab?.textContent?.includes('收藏')) {
        expect(badge.textContent?.trim()).toBe('2');
        foundFavBadge = true;
      }
    });
    expect(foundFavBadge).toBe(true);
  });

  it('clicking heart adds pop animation class', () => {
    render(<App />);

    const favBtn = screen.getByTestId('fav-list-sum');
    fireEvent.click(favBtn);

    // Should have pop class immediately after click
    expect(favBtn).toHaveClass('pop');
  });

  it('rapid favorite toggles keep localStorage in sync', () => {
    render(<App />);

    const favBtn = screen.getByTestId('fav-list-sum');

    // Rapid toggle: add, remove, add
    act(() => { fireEvent.click(favBtn); });
    act(() => { fireEvent.click(favBtn); });
    act(() => { fireEvent.click(favBtn); });

    // Should be favorited (odd number of toggles)
    const stored = JSON.parse(localStorage.getItem('excel-favorites') || '[]');
    expect(stored).toContain('sum');
  });
});
