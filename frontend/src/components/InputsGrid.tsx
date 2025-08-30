import React, { useEffect, useRef } from 'react'
import { i18n } from '../i18n'

interface Props {
  count: number
  values: string[]
  onChange: (values: string[]) => void
  onEnterLast?: () => void
}

export default function InputsGrid({ count, values, onChange, onEnterLast }: Props) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([])

  useEffect(() => {
    inputsRef.current[0]?.focus()
  }, [])

  const update = (idx: number, v: string) => {
    const next = values.slice()
    next[idx] = v
    onChange(next)
  }

  const focusIndex = (idx: number) => {
    const clamped = Math.max(0, Math.min(count - 1, idx))
    inputsRef.current[clamped]?.focus()
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, idx: number) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (idx === count - 1) {
        // Trigger grade when pressing Enter on the last input
        onEnterLast?.()
      } else {
        focusIndex(idx + 1)
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      focusIndex(idx + 1)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      focusIndex(idx - 1)
    }
  }

  return (
    <div role="group" aria-label={i18n.aria.inputsGroup} style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8 }}>
      {Array.from({ length: count }).map((_, i) => (
        <input
          key={i}
          ref={(el) => (inputsRef.current[i] = el)}
          type="text"
          value={values[i] || ''}
          onChange={(e) => update(i, e.target.value)}
          onKeyDown={(e) => onKeyDown(e, i)}
          placeholder={i18n.inputs.placeholder(i + 1)}
          aria-label={i18n.aria.inputWordNumber(i + 1)}
        />
      ))}
    </div>
  )
}
