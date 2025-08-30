import React from 'react'
import { i18n } from '../i18n'

interface Props {
  onStart: () => void
  loading?: boolean
  error?: string | null
}

export default function StartScreen({ onStart, loading = false, error = null }: Props) {
  return (
    <div>
      <button onClick={onStart} aria-label={i18n.aria.startGame} disabled={loading}>
        {loading ? i18n.app.loading : i18n.app.start}
      </button>
      {error && (
        <div role="alert" style={{ color: 'red', marginTop: 8 }}>
          {error}
        </div>
      )}
    </div>
  )
}
