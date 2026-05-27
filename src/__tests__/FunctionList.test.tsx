import { describe, it, expect, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import type { ExcelFunction } from '../types';
import FunctionList from '../components/FunctionList';

// ── Mock data ──

function makeFn(
  id: string,
  name: string,
  category: string,
  description: string,
): ExcelFunction {
  return {
    id,
    name,
    category,
    description,
    syntax: `${name}()`,
    parameters: [],
    examples: [{ description: '', formula: '', result: '', explanation: '' }],
  };
}

const SUM_FN = makeFn('sum',     'SUM',     '数学', '求和函数');
const AVG_FN = makeFn('average', 'AVERAGE', '统计', '平均值函数');
const IF_FN  = makeFn('if',      'IF',      '逻辑', '条件判断');
const VL_FN  = makeFn('vlookup', 'VLOOKUP', '查找', '查找函数');
const mockFunctions: ExcelFunction[] = [SUM_FN, AVG_FN, IF_FN, VL_FN];

const noop = () => {};
const alwaysFalse = () => false;

type FLProps = React.ComponentProps<typeof FunctionList>;

function renderList(overrides: Partial<FLProps> = {}) {
  const defaults: FLProps = {
    functions: mockFunctions,
    selectedFunction: null,
    onSelectFunction: noop,
    recentFunctions: [],
    favoriteFunctions: [],
    isFavorite: alwaysFalse,
    onToggleFavorite: noop,
    searchQuery: '',
    selectedCategory: 'all',
  };
  return render(<FunctionList {...defaults} {...overrides} />);
}

/** Get the heart SVG element inside a card that contains the given function name. */
function getHeartInCard(fnName: string): SVGElement | null {
  const heading = screen.getByRole('heading', { name: fnName });
  const card = heading.closest('.function-item');
  return card?.querySelector('svg.lucide-heart') ?? null;
}

// ── Tests ──

describe('FunctionList', () => {

  it('renders all three tabs with correct labels', () => {
    renderList({
      functions: mockFunctions.slice(0, 2),
      recentFunctions: [mockFunctions[0]],
      favoriteFunctions: mockFunctions.slice(1),
    });
    expect(screen.getByText('全部')).toBeInTheDocument();
    expect(screen.getByText('最近')).toBeInTheDocument();
    expect(screen.getByText('收藏')).toBeInTheDocument();
    // "全部" badge = 2 items
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  // ── Heart icon fill ──

  describe('heart icon fill attribute', () => {
    it('renders outline (fill="none") when not favourited', () => {
      renderList({ favoriteFunctions: [] });
      const heart = getHeartInCard('SUM');
      expect(heart?.getAttribute('fill')).toBe('none');
    });

    it('renders solid (fill="currentColor") when favourited', () => {
      renderList({
        favoriteFunctions: [SUM_FN],
        isFavorite: id => id === 'sum',
      });
      const heart = getHeartInCard('SUM');
      expect(heart?.getAttribute('fill')).toBe('currentColor');
    });

    it('re-renders from outline to solid after prop update', () => {
      const onToggle = vi.fn();
      const { rerender } = renderList({
        favoriteFunctions: [],
        isFavorite: alwaysFalse,
        onToggleFavorite: onToggle,
      });
      expect(getHeartInCard('SUM')?.getAttribute('fill')).toBe('none');

      const sumCard = screen.getByRole('heading', { name: 'SUM' }).closest('.function-item')!;
      const btn = within(sumCard as HTMLElement).getByRole('button', { name: '添加收藏' });
      fireEvent.click(btn);
      expect(onToggle).toHaveBeenCalledWith('sum');

      // Simulate parent passing updated props
      rerender(
        <FunctionList
          functions={mockFunctions}
          selectedFunction={null}
          onSelectFunction={noop}
          recentFunctions={[]}
          favoriteFunctions={[SUM_FN]}
          isFavorite={id => id === 'sum'}
          onToggleFavorite={onToggle}
          searchQuery=""
          selectedCategory="all"
        />
      );
      expect(getHeartInCard('SUM')?.getAttribute('fill')).toBe('currentColor');
    });
  });

  // ── Search filtering on all three tabs ──

  describe('search filtering per tab', () => {
    const favorites = [SUM_FN, IF_FN];

    it('"全部" tab shows search-filtered results', () => {
      renderList({
        functions: [SUM_FN],
        searchQuery: '求和',
      });
      expect(screen.getByText('SUM')).toBeInTheDocument();
      expect(screen.queryByText('IF')).not.toBeInTheDocument();
    });

    it('"收藏" tab applies search query to favourite list', () => {
      renderList({ favoriteFunctions: favorites, searchQuery: '条件' });
      fireEvent.click(screen.getByText('收藏'));
      // Only IF (description contains "条件") should appear
      expect(screen.getByText('IF')).toBeInTheDocument();
      expect(screen.queryByText('SUM')).not.toBeInTheDocument();
    });

    it('"收藏" tab respects category filter', () => {
      renderList({ favoriteFunctions: favorites, selectedCategory: '逻辑' });
      fireEvent.click(screen.getByText('收藏'));
      expect(screen.getByText('IF')).toBeInTheDocument();
      expect(screen.queryByText('SUM')).not.toBeInTheDocument();
    });

    it('"最近" tab applies search and category together', () => {
      const recents = [SUM_FN, AVG_FN]; // SUM (数学), AVG (统计)
      renderList({ recentFunctions: recents, searchQuery: '函数', selectedCategory: '统计' });
      fireEvent.click(screen.getByText('最近'));
      expect(screen.queryByText('SUM')).not.toBeInTheDocument(); // wrong category
      expect(screen.getByText('AVERAGE')).toBeInTheDocument();     // matches both
    });

    it('badge counts reflect the filtered results after switching tabs', () => {
      renderList({
        functions: mockFunctions,
        favoriteFunctions: [SUM_FN, IF_FN],
        searchQuery: '条件', // only IF matches
      });
      // Switch to 收藏 tab — only IF should appear
      fireEvent.click(screen.getByText('收藏'));
      expect(screen.getByText('IF')).toBeInTheDocument();
      expect(screen.queryByText('SUM')).not.toBeInTheDocument();
      // Badge should show "1"
      expect(screen.getByText('1')).toBeInTheDocument();
    });
  });

  // ── Empty states ──

  describe('empty states', () => {
    it('收藏 tab shows its own empty-state message', () => {
      renderList({ favoriteFunctions: [] });
      fireEvent.click(screen.getByText('收藏'));
      expect(screen.getByText('还没有收藏的函数')).toBeInTheDocument();
      expect(screen.getByText('点击心形图标添加')).toBeInTheDocument();
    });

    it('最近 tab shows its own empty-state message', () => {
      renderList({ recentFunctions: [] });
      fireEvent.click(screen.getByText('最近'));
      expect(screen.getByText('还没有查看记录')).toBeInTheDocument();
      expect(screen.getByText('点击函数开始学习吧')).toBeInTheDocument();
    });

    it('全部 tab shows the generic search-empty message', () => {
      renderList({ functions: [] });
      expect(screen.getByText('没有找到匹配的函数')).toBeInTheDocument();
      expect(screen.getByText('尝试调整搜索条件或选择其他分类')).toBeInTheDocument();
    });
  });

  // ── Toggle sync ──

  describe('favourite toggle interaction', () => {
    it('clicking a list card heart fires onToggleFavorite with the correct id', () => {
      const onToggle = vi.fn();
      renderList({ onToggleFavorite: onToggle });
      // Target the heart inside the SUM card specifically
      const sumCard = screen.getByRole('heading', { name: 'SUM' }).closest('.function-item')!;
      const btn = within(sumCard as HTMLElement).getByRole('button', { name: '添加收藏' });
      fireEvent.click(btn);
      expect(onToggle).toHaveBeenCalledWith('sum');
    });

    it('clicking the heart does not trigger card selection (onSelectFunction)', () => {
      const onSelect = vi.fn();
      renderList({ onSelectFunction: onSelect });
      const sumCard = screen.getByRole('heading', { name: 'SUM' }).closest('.function-item')!;
      const btn = within(sumCard as HTMLElement).getByRole('button', { name: '添加收藏' });
      fireEvent.click(btn);
      expect(onSelect).not.toHaveBeenCalled();
    });
  });
});
