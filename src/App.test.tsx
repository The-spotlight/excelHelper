import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import App from './App'

describe('App Favorites Feature', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('loads favorites from localStorage on mount', () => {
    localStorage.setItem('excel-helper-favorites', JSON.stringify(['sum']))
    render(<App />)
    
    expect(screen.getByTitle('取消收藏')).toBeInTheDocument()
  })

  it('saves favorites to localStorage when toggling', () => {
    render(<App />)
    
    const favoriteButton = screen.getAllByTitle('收藏')[0]
    fireEvent.click(favoriteButton)
    
    const saved = JSON.parse(localStorage.getItem('excel-helper-favorites') || '[]')
    expect(saved).toContain('sum')
  })

  it('filters functions when selecting favorites category', () => {
    render(<App />)
    
    const favoriteButton = screen.getAllByTitle('收藏')[0]
    fireEvent.click(favoriteButton)
    
    const favoritesCategory = screen.getByText('我的收藏')
    fireEvent.click(favoritesCategory)
    
    expect(screen.getByText('1 个函数')).toBeInTheDocument()
    expect(screen.getByText('SUM')).toBeInTheDocument()
    expect(screen.queryByText('AVERAGE')).not.toBeInTheDocument()
  })

  it('shows empty state when no favorites in favorites category', () => {
    render(<App />)
    
    const favoritesCategory = screen.getByText('我的收藏')
    fireEvent.click(favoritesCategory)
    
    expect(screen.getByText('没有找到匹配的函数')).toBeInTheDocument()
  })

  it('removes favorite when clicking active favorite button', () => {
    localStorage.setItem('excel-helper-favorites', JSON.stringify(['sum']))
    render(<App />)
    
    const favoriteButton = screen.getByTitle('取消收藏')
    fireEvent.click(favoriteButton)
    
    const saved = JSON.parse(localStorage.getItem('excel-helper-favorites') || '[]')
    expect(saved).not.toContain('sum')
  })
})
