import React from 'react'

export default function NounList({ nouns }: { nouns: string[] }) {
  return (
    <ol style={{ columns: 1, gap: 24 }}>
      {nouns.map((n, i) => (
        <ol key={i} style={{ marginBottom: 4 }}>{n}</ol>
      ))}
    </ol>
  )
}
