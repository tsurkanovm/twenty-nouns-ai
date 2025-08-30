import React from 'react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { TimeProvider, useTime } from '../time/TimeProvider'

function wrapper({ children }: { children: React.ReactNode }) {
  return <TimeProvider>{children}</TimeProvider>
}

describe('TimeProvider', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('counts down to zero and stops', () => {
    const { result } = renderHook(() => useTime(), { wrapper })

    act(() => {
      result.current.start(3)
    })

    expect(result.current.remaining).toBe(3)
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(result.current.remaining).toBe(2)

    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(result.current.remaining).toBe(0)
    expect(result.current.isRunning).toBe(false)
  })
})
