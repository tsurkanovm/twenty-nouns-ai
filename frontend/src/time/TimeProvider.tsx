import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

export type TimeContextValue = {
  remaining: number
  isRunning: boolean
  start: (seconds: number) => void
  stop: () => void
  reset: () => void
}

const TimeContext = createContext<TimeContextValue | undefined>(undefined)

export function TimeProvider({ children }: { children: React.ReactNode }) {
  const intervalRef = useRef<number | null>(null)
  const [remaining, setRemaining] = useState(0)
  const [isRunning, setIsRunning] = useState(false)

  const clear = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const tick = useCallback(() => {
    setRemaining((s) => {
      if (s <= 1) {
        clear()
        setIsRunning(false)
        return 0
      }
      return s - 1
    })
  }, [clear])

  const start = useCallback((seconds: number) => {
    clear()
    setRemaining(seconds)
    setIsRunning(true)
    intervalRef.current = window.setInterval(tick, 1000)
  }, [tick, clear])

  const stop = useCallback(() => {
    clear()
    setIsRunning(false)
  }, [clear])

  const reset = useCallback(() => {
    clear()
    setRemaining(0)
    setIsRunning(false)
  }, [clear])

  useEffect(() => {
    return () => {
      clear()
    }
  }, [clear])

  const value = useMemo<TimeContextValue>(() => ({ remaining, isRunning, start, stop, reset }), [remaining, isRunning, start, stop, reset])

  return <TimeContext.Provider value={value}>{children}</TimeContext.Provider>
}

export function useTime(): TimeContextValue {
  const ctx = useContext(TimeContext)
  if (!ctx) throw new Error('useTime must be used within TimeProvider')
  return ctx
}
