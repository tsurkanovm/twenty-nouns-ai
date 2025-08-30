import React, { useEffect, useMemo, useReducer, useRef } from 'react'
import Timer from '@/components/Timer'
import NounList from '@/components/NounList'
import InputsGrid from '@/components/InputsGrid'
import ResultsView from '@/components/ResultsView'
import StartScreen from '@/components/StartScreen'
import { getNouns as apiGetNouns, grade as apiGrade, GradeResponse } from '../api'
import { TimeProvider, useTime } from '../time/TimeProvider'
import { i18n } from '../i18n'

type Phase = 'idle' | 'show' | 'input' | 'result'

type State = {
  phase: Phase
  nouns: string[]
  answers: string[]
  grade: GradeResponse | null
  loading: boolean
  error: string | null
}

type Event =
  | { type: 'START' }
  | { type: 'NOUNS_LOADED'; nouns: string[] }
  | { type: 'SHOW_DONE' }
  | { type: 'INPUT_DONE' }
  | { type: 'GRADED'; grade: GradeResponse }
  | { type: 'ERROR'; message: string }
  | { type: 'RESET' }
  | { type: 'SET_ANSWERS'; answers: string[] }

const initialState: State = {
  phase: 'idle',
  nouns: [],
  answers: Array(20).fill(''),
  grade: null,
  loading: false,
  error: null,
}

function reducer(state: State, event: Event): State {
  switch (event.type) {
    case 'START':
      return { ...initialState, loading: true, phase: 'idle' }
    case 'NOUNS_LOADED':
      return { ...state, loading: false, error: null, nouns: event.nouns, phase: 'show' }
    case 'SHOW_DONE':
      return { ...state, phase: 'input' }
    case 'SET_ANSWERS':
      return { ...state, answers: event.answers }
    case 'INPUT_DONE':
      return { ...state, loading: true }
    case 'GRADED':
      return { ...state, loading: false, grade: event.grade, phase: 'result' }
    case 'ERROR':
      return { ...state, loading: false, error: event.message, phase: 'result' }
    case 'RESET':
      return { ...initialState }
    default:
      return state
  }
}

const SHOW_SECONDS = 90
const INPUT_SECONDS = 90

function GameInner() {
  const [state, dispatch] = useReducer(reducer, initialState)
  const { remaining, isRunning, start, reset } = useTime()
  const nounsAbort = useRef<AbortController | null>(null)
  const gradeAbort = useRef<AbortController | null>(null)
  // Flags to ensure we only transition once per phase when the timer completes
  const showStartedRef = useRef<boolean>(false)
  const inputStartedRef = useRef<boolean>(false)

  // Reset flags when moving to idle/result (safety)
  useEffect(() => {
    if (state.phase === 'idle' || state.phase === 'result') {
      showStartedRef.current = false
      inputStartedRef.current = false
    }
  }, [state.phase])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      nounsAbort.current?.abort()
      gradeAbort.current?.abort()
      reset()
    }
  }, [reset])

  const canStart = state.phase === 'idle' || state.phase === 'result'

  // Start flow
  const startGame = async () => {
    dispatch({ type: 'START' })
    // abort previous nouns request if any
    nounsAbort.current?.abort()
    const controller = new AbortController()
    nounsAbort.current = controller
    try {
      const data = await apiGetNouns(20, { signal: controller.signal })
      dispatch({ type: 'NOUNS_LOADED', nouns: data.nouns || [] })
    } catch (e: any) {
      if (e?.name === 'AbortError') return
      dispatch({ type: 'ERROR', message: e?.message || 'Сталася помилка' })
    }
  }

  // When entering show, start the show timer (do not mark started until timer actually runs)
  useEffect(() => {
    if (state.phase === 'show') {
      showStartedRef.current = false
      inputStartedRef.current = false
      start(SHOW_SECONDS)
    }
  }, [state.phase, start])

  // Transition from show -> input when timer completes (remaining 0 and timer stopped)
  useEffect(() => {
    // Mark show as started once the timer is actually running to avoid race on initial start
    if (state.phase === 'show' && isRunning && remaining > 0) {
      showStartedRef.current = true
    }
    if (state.phase === 'show' && showStartedRef.current && remaining === 0 && !isRunning) {
      showStartedRef.current = false
      dispatch({ type: 'SHOW_DONE' })
    }
  }, [remaining, isRunning, state.phase])

  // When entering input, start the input timer (do not mark started until timer actually runs)
  useEffect(() => {
    if (state.phase === 'input') {
      inputStartedRef.current = false
      start(INPUT_SECONDS)
    }
  }, [state.phase, start])

  // Transition from input -> result (grade) when timer completes
  useEffect(() => {
    // Mark input as started once the timer is running to avoid race
    if (state.phase === 'input' && isRunning && remaining > 0) {
      inputStartedRef.current = true
    }
    if (state.phase === 'input' && inputStartedRef.current && remaining === 0 && !isRunning) {
      inputStartedRef.current = false
      void onInputEnd()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, isRunning, state.phase])

  const onInputEnd = async () => {
    // stop/reset timer to avoid duplicate trigger
    inputStartedRef.current = false
    reset()
    dispatch({ type: 'INPUT_DONE' })
    gradeAbort.current?.abort()
    const controller = new AbortController()
    gradeAbort.current = controller
    try {
      const data = await apiGrade({ target: state.nouns, answers: state.answers }, { signal: controller.signal })
      dispatch({ type: 'GRADED', grade: data })
    } catch (e: any) {
      if (e?.name === 'AbortError') return
      dispatch({ type: 'ERROR', message: e?.message || 'Сталася помилка під час оцінювання' })
    }
  }

  const header = useMemo(() => {
    switch (state.phase) {
      case 'idle':
        return i18n.headers.idle
      case 'show':
        return i18n.headers.show(SHOW_SECONDS)
      case 'input':
        return i18n.headers.input(INPUT_SECONDS)
      case 'result':
        return i18n.headers.results
    }
  }, [state.phase])

  return (
    <div>
      <h2 aria-live="polite">{header}</h2>

      {canStart && <StartScreen onStart={startGame} loading={state.loading} error={state.error} />}

      {state.phase === 'show' && (
        <div>
          <Timer key="show" ariaLabel={i18n.aria.timerShow} />
          <NounList nouns={state.nouns} />
        </div>
      )}

      {state.phase === 'input' && (
        <div>
          <Timer key="input" ariaLabel={i18n.aria.timerInput} />
          <InputsGrid values={state.answers} onChange={(a) => dispatch({ type: 'SET_ANSWERS', answers: a })} count={20} onEnterLast={onInputEnd} />
          <div style={{ marginTop: 12 }}>
            <button onClick={onInputEnd} aria-label={i18n.aria.evaluateNow} disabled={state.loading}>{i18n.aria.evaluateNow}</button>
          </div>
        </div>
      )}

      {state.phase === 'result' && state.grade && (
        <ResultsView expected={state.nouns} result={state.grade} onPlayAgain={() => { reset(); dispatch({ type: 'RESET' }) }} />
      )}
    </div>
  )
}

export default function Game() {
  return (
    <TimeProvider>
      <GameInner />
    </TimeProvider>
  )
}
