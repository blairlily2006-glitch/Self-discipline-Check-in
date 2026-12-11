import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react'
import { createInitialState, gameReducer, validateState } from '../domain/game'
import type { AppTask, CatType, GameAction, GameState } from '../domain/types'

const STORAGE_KEY = 'mao-memento.web.v1'

export interface GameApi {
  state: GameState
  dispatch: (action: GameAction) => void
  adopt: (catType: CatType) => void
  saveTask: (task: AppTask) => void
  deleteTask: (id: string) => void
  completeTask: (id: string) => void
  startFocus: (plannedSeconds: number, taskTitle: string, difficulty?: 'normal' | 'hard') => void
  pauseFocus: (id: string) => void
  resumeFocus: (id: string) => void
  finishFocus: (id: string, interrupted: boolean) => void
  purchase: (itemId: string) => void
  useItem: (itemId: string) => void
  claimGrowthReward: (node: number) => void
  updateProfile: (nickname: string, catName: string) => void
  toggleNight: () => void
  notify: (message: string) => void
}

const GameContext = createContext<GameApi | null>(null)

function loadState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? validateState(JSON.parse(raw)) : createInitialState()
  } catch {
    return createInitialState()
  }
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, undefined, loadState)
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch { /* Storage may be disabled by the browser. */ }
  }, [state])
  useEffect(() => {
    const recover = () => dispatch({ type: 'focus/reconcile', now: Date.now() })
    window.addEventListener('focus', recover)
    document.addEventListener('visibilitychange', recover)
    return () => {
      window.removeEventListener('focus', recover)
      document.removeEventListener('visibilitychange', recover)
    }
  }, [])

  const api = useMemo<GameApi>(() => ({
    state,
    dispatch,
    adopt: (catType) => dispatch({ type: 'profile/adopt', catType }),
    saveTask: (task) => dispatch({ type: 'task/save', task }),
    deleteTask: (id) => dispatch({ type: 'task/delete', id }),
    completeTask: (id) => dispatch({ type: 'task/complete', id, now: Date.now() }),
    startFocus: (plannedSeconds, taskTitle, difficulty = 'normal') => dispatch({ type: 'focus/start', id: crypto.randomUUID(), plannedSeconds, taskTitle, difficulty, now: Date.now() }),
    pauseFocus: (id) => dispatch({ type: 'focus/pause', id, now: Date.now() }),
    resumeFocus: (id) => dispatch({ type: 'focus/resume', id, now: Date.now() }),
    finishFocus: (id, interrupted) => dispatch({ type: 'focus/finish', id, interrupted, now: Date.now() }),
    purchase: (itemId) => dispatch({ type: 'shop/purchase', itemId, transactionId: crypto.randomUUID(), now: Date.now() }),
    useItem: (itemId) => dispatch({ type: 'shop/use', itemId, now: Date.now() }),
    claimGrowthReward: (node) => dispatch({ type: 'growth/claim', node, now: Date.now() }),
    updateProfile: (nickname, catName) => dispatch({ type: 'profile/update', nickname, catName }),
    toggleNight: () => dispatch({ type: 'room/toggle-night' }),
    notify: (message) => dispatch({ type: 'notice/show', message }),
  }), [state])

  return <GameContext.Provider value={api}>{children}</GameContext.Provider>
}

export function useGame() {
  const context = useContext(GameContext)
  if (!context) throw new Error('useGame must be used inside GameProvider')
  return context
}

export function useGameNotice() {
  const { state, dispatch } = useGame()
  const dismiss = useCallback(() => dispatch({ type: 'notice/dismiss' }), [dispatch])
  return { notice: state.notice, dismiss }
}
