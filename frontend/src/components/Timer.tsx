import React from 'react'
import { useTime } from '../time/TimeProvider'

interface Props {
  ariaLabel?: string
}

function formatMMSS(total: number): string {
  const m = Math.floor(total / 60)
  const s = total % 60
  const mm = m.toString().padStart(2, '0')
  const ss = s.toString().padStart(2, '0')
  return `${mm}:${ss}`
}

export default function Timer({ ariaLabel }: Props) {
  const { remaining } = useTime()
  return (
    <div role="timer" aria-live="polite" aria-label={ariaLabel} style={{ fontSize: 18, margin: '8px 0' }}>
      {formatMMSS(remaining)}
    </div>
  )
}
