import React from 'react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import Game from '@/pages/Game'

vi.mock('../api', () => {
  return {
    getNouns: vi.fn(async () => ({ nouns: Array.from({ length: 20 }, (_, i) => `n${i}`), source: 'test' })),
    grade: vi.fn(async () => ({ results: [], score: 0, correct: [], missed: [], extra: [] })),
  }
})

describe('Game timing transitions', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('transitions show -> input -> result on timer completion', async () => {
    render(<Game />)

    // Start screen present
    const startBtn = await screen.findByRole('button', { name: /start|почат/i })
    await act(async () => {
      fireEvent.click(startBtn)
    })

    // After nouns loaded, should be in show phase and show a timer
    // Advance a microtask to resolve getNouns
    await act(async () => {})

    // Expect header to include 60s text
    expect(screen.getByRole('heading').textContent).toMatch(/60с/)

    // Advance show timer 60s
    await act(async () => {
      vi.advanceTimersByTime(60000)
    })

    // Now should be input phase with 120s header
    expect(screen.getByRole('heading').textContent).toMatch(/120с/)

    // Advance input timer 120s to trigger grading and result
    await act(async () => {
      vi.advanceTimersByTime(120000)
    })

    // After grading, should show results header
    expect(screen.getByRole('heading').textContent).toMatch(/Результати/i)
  })
})
