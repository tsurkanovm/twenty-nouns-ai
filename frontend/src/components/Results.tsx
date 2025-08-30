import React from 'react'

interface Props {
  expected: string[]
  result: { correct: string[]; missed: string[]; extra: string[]; score: number }
}

export default function Results({ expected, result }: Props) {
  const { correct, missed, extra, score } = result
  return (
    <div>
      <h3>Рахунок: {score}</h3>
      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
        <div>
          <h4>Вгадані</h4>
          <ul>
            {correct.map((n) => (
              <li key={n} style={{ color: 'green' }}>{n}</li>
            ))}
          </ul>
        </div>
        <div>
          <h4>Пропущені</h4>
          <ul>
            {missed.map((n) => (
              <li key={n} style={{ color: 'red' }}>{n}</li>
            ))}
          </ul>
        </div>
        {extra.length > 0 && (
          <div>
            <h4>Зайві</h4>
            <ul>
              {extra.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <details style={{ marginTop: 8 }}>
        <summary>Показати всі іменники</summary>
        <div style={{ marginTop: 8 }}>
          {expected.join(', ')}
        </div>
      </details>
    </div>
  )
}
