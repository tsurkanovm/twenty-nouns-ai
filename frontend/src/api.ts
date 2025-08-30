const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000'

export type NounsResponse = {
  nouns: string[]
  source: string
}

export async function getNouns(
  count: number = 20,
  opts?: { signal?: AbortSignal }
): Promise<NounsResponse> {
  const res = await fetch(`${API_BASE}/nouns`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ count }),
    signal: opts?.signal,
  })
  if (!res.ok) throw new Error(`Failed to load nouns: ${res.status}`)
  return res.json()
}

export type GradeBody = {
  target?: string[]
  expected?: string[]
  answers: string[]
}

export type GradeResponse = {
  results: { word: string; status: 'correct' | 'missed' | 'extra'; matchIndex: number | null }[]
  score: number
  correct: string[]
  missed: string[]
  extra: string[]
}

export async function grade(
  body: GradeBody,
  opts?: { signal?: AbortSignal }
): Promise<GradeResponse> {
  const res = await fetch(`${API_BASE}/grade`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: opts?.signal,
  })
  if (!res.ok) throw new Error(`Failed to grade: ${res.status}`)
  return res.json()
}
