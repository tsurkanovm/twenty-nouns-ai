import React, { useEffect, useRef } from 'react'
import type { GradeResponse } from '../api'
import { i18n } from '../i18n'

interface Props {
  expected: string[]
  result: GradeResponse
  onPlayAgain?: () => void
}

export default function ResultsView({ expected, result, onPlayAgain }: Props) {
  const { missed, results, score } = result
  const playAgainRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    // Focus the "Play again" button when the results view appears
    playAgainRef.current?.focus()
  }, [])

  return (
    <div>
      <h3>
        {i18n.results.summary}: {score} / 20
      </h3>

      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
        <div>
          <h4>{i18n.results.yourAnswers}</h4>
          <ul>
            {results.map((r, idx) => (
              <li key={`${r.word}-${idx}`} style={{ color: r.status === 'correct' ? 'green' : undefined }}>
                {r.word}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4>{i18n.results.missed}</h4>
          <ul>
            {missed.map((n) => (
              <li key={n} style={{ color: 'red' }}>{n}</li>
            ))}
          </ul>
        </div>
      </div>

      <details style={{ marginTop: 8 }}>
        <summary>{i18n.results.showAllNouns}</summary>
        <div style={{ marginTop: 8 }}>
          {expected.join(', ')}
        </div>
      </details>

      <div style={{ marginTop: 12 }}>
        <button ref={playAgainRef} onClick={onPlayAgain} aria-label={i18n.aria.playAgain}>
          {i18n.results.playAgain}
        </button>
      </div>
    </div>
  )
}
