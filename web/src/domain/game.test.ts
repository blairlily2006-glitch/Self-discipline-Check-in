import { describe, expect, it } from 'vitest'
import { createInitialState, gameReducer, remainingSeconds } from './game'

const now = 1_800_000_000_000

describe('MaoMemento game rules', () => {
  it('awards a task completion once and synchronizes growth and coins', () => {
    let state = createInitialState()
    state = gameReducer(state, { type: 'task/save', task: { id: 't1', title: '读十页', category: '学习', focusLevel: '专注', createdAt: now, completedAt: null } })
    state = gameReducer(state, { type: 'task/complete', id: 't1', now })
    state = gameReducer(state, { type: 'task/complete', id: 't1', now: now + 1 })

    expect(state.profile.coins).toBe(140)
    expect(state.profile.growth).toBe(10)
    expect(state.ledger).toHaveLength(1)
  })

  it('derives a paused and running timer from timestamps without losing paused time', () => {
    let state = gameReducer(createInitialState(), { type: 'focus/start', id: 'f1', plannedSeconds: 60, taskTitle: '阅读', now })
    expect(remainingSeconds(state.sessions[0], now + 12_000)).toBe(48)
    state = gameReducer(state, { type: 'focus/pause', id: 'f1', now: now + 12_000 })
    expect(remainingSeconds(state.sessions[0], now + 80_000)).toBe(48)
    state = gameReducer(state, { type: 'focus/resume', id: 'f1', now: now + 80_000 })
    expect(remainingSeconds(state.sessions[0], now + 90_000)).toBe(38)
  })

  it('pays for a completed focus once and does not reward an interruption', () => {
    let state = gameReducer(createInitialState(), { type: 'focus/start', id: 'f1', plannedSeconds: 300, taskTitle: '阅读', now })
    state = gameReducer(state, { type: 'focus/finish', id: 'f1', interrupted: false, now: now + 300_000 })
    state = gameReducer(state, { type: 'focus/finish', id: 'f1', interrupted: false, now: now + 310_000 })
    expect(state.profile.coins).toBe(130)
    expect(state.profile.growth).toBe(5)
    expect(state.profile.totalFocusSeconds).toBe(300)
    expect(state.ledger).toHaveLength(1)

    state = gameReducer(state, { type: 'focus/start', id: 'f2', plannedSeconds: 300, taskTitle: '写作', now: now + 400_000 })
    state = gameReducer(state, { type: 'focus/finish', id: 'f2', interrupted: true, now: now + 450_000 })
    expect(state.profile.coins).toBe(130)
    expect(state.profile.totalFocusSeconds).toBe(350)
  })

  it('guards purchases and consumes owned items while wearable items remain equipped', () => {
    let state = createInitialState()
    state = { ...state, profile: { ...state.profile, coins: 100 } }
    state = gameReducer(state, { type: 'shop/purchase', itemId: 'hat', transactionId: 'p1', now })
    expect(state.profile.coins).toBe(60)
    state = gameReducer(state, { type: 'shop/use', itemId: 'hat', now })
    expect(state.inventory.hat).toBe(1)
    expect(state.profile.equippedItem).toBe('hat')

    state = gameReducer(state, { type: 'shop/purchase', itemId: 'lemon', transactionId: 'p2', now })
    expect(state.profile.coins).toBe(35)
    state = gameReducer(state, { type: 'shop/use', itemId: 'lemon', now })
    expect(state.inventory.lemon).toBe(0)
  })

  it('rejects purchases that exceed the shared wallet balance', () => {
    const state = gameReducer({ ...createInitialState(), profile: { ...createInitialState().profile, coins: 20 } }, { type: 'shop/purchase', itemId: 'hat', transactionId: 'p1', now })
    expect(state.profile.coins).toBe(20)
    expect(state.inventory.hat).toBe(0)
    expect(state.notice).toContain('金币不够')
  })

  it('claims an unlocked growth reward only once', () => {
    let state = createInitialState()
    state = { ...state, profile: { ...state.profile, growth: 30 } }
    state = gameReducer(state, { type: 'growth/claim', node: 1, now })
    state = gameReducer(state, { type: 'growth/claim', node: 1, now: now + 1 })
    expect(state.profile.coins).toBe(145)
    expect(state.claimedGrowth).toEqual([1])
    expect(state.ledger).toHaveLength(1)
  })

  it('equips multiple wardrobe categories while replacing only the same category', () => {
    let state = { ...createInitialState(), profile: { ...createInitialState().profile, coins: 500 } }
    state = gameReducer(state, { type: 'shop/purchase', itemId: 'hat', transactionId: 'wardrobe-1', now })
    state = gameReducer(state, { type: 'shop/purchase', itemId: 'top-sweater', transactionId: 'wardrobe-2', now })
    state = gameReducer(state, { type: 'shop/use', itemId: 'hat', now })
    state = gameReducer(state, { type: 'shop/use', itemId: 'top-sweater', now })
    expect(state.profile.equippedItems).toMatchObject({ 帽子: 'hat', 上衣: 'top-sweater' })
    expect(state.profile.equippedItem).toBe('top-sweater')
  })

  it('spends diamonds for diamond wardrobe items', () => {
    let state = createInitialState()
    state = gameReducer(state, { type: 'shop/purchase', itemId: 'eyes-star', transactionId: 'diamond-1', now })
    expect(state.profile.diamonds).toBe(8)
    expect(state.inventory['eyes-star']).toBe(1)
  })
})
