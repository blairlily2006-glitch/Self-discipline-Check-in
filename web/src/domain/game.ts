import { cats, defaultCatName, items } from './catalog'
import type { AppTask, FocusSession, GameAction, GameState, Profile, WalletEntry } from './types'

const initialProfile: Profile = {
  nickname: '小主人',
  catName: '团子',
  catType: 'ginger',
  hasAdopted: false,
  coins: 30,
  growth: 0,
  completedTasks: 0,
  totalFocusSeconds: 0,
  mood: '心情不错',
  equippedItem: '',
  isNight: false,
}

export function createInitialState(): GameState {
  return {
    schemaVersion: 1,
    profile: { ...initialProfile },
    tasks: [],
    sessions: [],
    inventory: Object.fromEntries(items.map((item) => [item.id, 0])),
    ledger: [],
    claimedGrowth: [],
    notice: null,
  }
}

export function remainingSeconds(session: FocusSession, now: number) {
  if (session.status !== 'running') return Math.max(0, session.remainingWhenPaused)
  return Math.max(0, session.remainingWhenPaused - Math.floor((now - session.segmentStartedAt) / 1000))
}

export function unlockedGrowth(growth: number) {
  return Math.min(5, Math.floor(growth / 20))
}

function addLedger(state: GameState, entry: WalletEntry): GameState {
  if (state.ledger.some((row) => row.transactionKey === entry.transactionKey)) return state
  return { ...state, profile: { ...state.profile, coins: state.profile.coins + entry.amount }, ledger: [entry, ...state.ledger] }
}

function notice(state: GameState, text: string): GameState {
  return { ...state, notice: text }
}

function updateSession(state: GameState, id: string, change: (session: FocusSession) => FocusSession) {
  return { ...state, sessions: state.sessions.map((session) => session.id === id ? change(session) : session) }
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'profile/adopt': {
      const cat = cats.find((entry) => entry.id === action.catType)
      if (!cat) return state
      return notice({ ...state, profile: { ...state.profile, catType: cat.id, catName: defaultCatName(cat.id), hasAdopted: true } }, `欢迎${cat.name}回家！`)
    }
    case 'profile/update': {
      const nickname = action.nickname.trim().slice(0, 20)
      const catName = action.catName.trim().slice(0, 20)
      if (!nickname || !catName) return notice(state, '昵称和猫咪名字都不能为空。')
      return notice({ ...state, profile: { ...state.profile, nickname, catName } }, '资料已保存')
    }
    case 'room/toggle-night':
      return { ...state, profile: { ...state.profile, isNight: !state.profile.isNight } }
    case 'task/save': {
      const title = action.task.title.trim().slice(0, 50)
      if (!title) return notice(state, '先给任务起个名字吧。')
      const existing = state.tasks.some((task) => task.id === action.task.id)
      const task: AppTask = { ...action.task, title }
      return notice({ ...state, tasks: existing ? state.tasks.map((row) => row.id === task.id ? task : row) : [task, ...state.tasks] }, existing ? '任务已更新' : '任务添加成功')
    }
    case 'task/delete':
      return notice({ ...state, tasks: state.tasks.filter((task) => task.id !== action.id) }, '任务已删除')
    case 'task/complete': {
      const task = state.tasks.find((entry) => entry.id === action.id)
      if (!task || task.completedAt !== null) return state
      let next = { ...state, tasks: state.tasks.map((entry) => entry.id === task.id ? { ...entry, completedAt: action.now } : entry) }
      next = { ...next, profile: { ...next.profile, growth: next.profile.growth + 5, completedTasks: next.profile.completedTasks + 1 } }
      next = addLedger(next, { transactionKey: `task-${task.id}`, amount: 8, reason: '任务完成奖励', createdAt: action.now })
      return notice(next, '任务完成！获得 8 金币和 5 成长值')
    }
    case 'focus/start': {
      if (state.sessions.some((session) => session.status === 'running' || session.status === 'paused')) return notice(state, '先结束当前专注，再开启新的计时吧。')
      const seconds = Math.max(60, Math.floor(action.plannedSeconds))
      const session: FocusSession = {
        id: action.id,
        startedAt: action.now,
        segmentStartedAt: action.now,
        plannedSeconds: seconds,
        remainingWhenPaused: seconds,
        actualSeconds: 0,
        pausedAt: null,
        status: 'running',
        taskTitle: action.taskTitle,
        difficulty: action.difficulty ?? 'normal',
      }
      return notice({ ...state, sessions: [session, ...state.sessions] }, '专注开始，团子陪着你')
    }
    case 'focus/pause':
      return updateSession(state, action.id, (session) => session.status !== 'running' ? session : {
        ...session, status: 'paused', remainingWhenPaused: remainingSeconds(session, action.now), pausedAt: action.now,
      })
    case 'focus/resume':
      return updateSession(state, action.id, (session) => session.status !== 'paused' ? session : {
        ...session, status: 'running', segmentStartedAt: action.now, pausedAt: null,
      })
    case 'focus/finish': {
      const session = state.sessions.find((entry) => entry.id === action.id)
      if (!session || (session.status !== 'running' && session.status !== 'paused')) return state
      const remaining = remainingSeconds(session, action.now)
      const elapsed = Math.max(0, Math.min(session.plannedSeconds, session.plannedSeconds - remaining))
      const completed = !action.interrupted && remaining === 0
      let next = updateSession(state, session.id, (entry) => ({
        ...entry,
        status: completed ? 'completed' : 'interrupted',
        remainingWhenPaused: remaining,
        actualSeconds: elapsed,
        pausedAt: action.now,
      }))
      next = { ...next, profile: { ...next.profile, totalFocusSeconds: next.profile.totalFocusSeconds + elapsed, mood: completed ? '今天也很棒' : '需要休息一下' } }
      if (completed) {
        const coins = session.difficulty === 'hard' ? 20 : Math.max(5, Math.floor(session.plannedSeconds / 300) * 3)
        const growth = Math.max(3, Math.floor(session.plannedSeconds / 600) * 4)
        next = { ...next, profile: { ...next.profile, growth: next.profile.growth + growth } }
        next = addLedger(next, { transactionKey: `focus-${session.id}`, amount: coins, reason: '专注完成奖励', createdAt: action.now })
      }
      return notice(next, completed ? '专注完成！奖励已经送到' : '专注已结束，休息一下再继续吧')
    }
    case 'focus/reconcile': {
      const active = state.sessions.find((session) => session.status === 'running')
      if (!active || remainingSeconds(active, action.now) > 0) return state
      return gameReducer(state, { type: 'focus/finish', id: active.id, interrupted: false, now: action.now })
    }
    case 'shop/purchase': {
      const item = items.find((entry) => entry.id === action.itemId)
      if (!item) return state
      if (state.profile.coins < item.price) return notice(state, '金币不够，再完成几个任务来赚取金币吧。')
      let next = addLedger(state, { transactionKey: action.transactionId, amount: -item.price, reason: `购买${item.name}`, createdAt: action.now })
      if (next === state) return state
      next = { ...next, inventory: { ...next.inventory, [item.id]: (next.inventory[item.id] ?? 0) + 1 } }
      return notice(next, `${item.name}已放入背包`)
    }
    case 'shop/use': {
      const item = items.find((entry) => entry.id === action.itemId)
      if (!item) return state
      const quantity = state.inventory[item.id] ?? 0
      if (quantity < 1) return notice(state, '背包里没有这件道具了。')
      const isWearable = item.category === '装扮'
      return notice({
        ...state,
        inventory: isWearable ? state.inventory : { ...state.inventory, [item.id]: quantity - 1 },
        profile: {
          ...state.profile,
          equippedItem: isWearable ? item.id : state.profile.equippedItem,
          mood: item.effect,
          growth: state.profile.growth + (isWearable ? 0 : 1),
        },
      }, `${state.profile.catName}${item.effect}`)
    }
    case 'growth/claim': {
      const node = Math.floor(action.node)
      if (node < 1 || node > unlockedGrowth(state.profile.growth) || state.claimedGrowth.includes(node)) return notice(state, '这个奖励还未解锁，或已经领取过了。')
      let next = { ...state, claimedGrowth: [...state.claimedGrowth, node].sort((a, b) => a - b) }
      next = addLedger(next, { transactionKey: `growth-${node}`, amount: node * 10, reason: '成长路线奖励', createdAt: action.now })
      return notice(next, `成长奖励已领取：${node * 10} 金币`)
    }
    case 'notice/dismiss':
      return state.notice ? { ...state, notice: null } : state
  }
}

export function validateState(value: unknown): GameState {
  const initial = createInitialState()
  if (!value || typeof value !== 'object') return initial
  const stored = value as Partial<GameState>
  if (stored.schemaVersion !== 1 || !stored.profile || !Array.isArray(stored.tasks) || !Array.isArray(stored.sessions)) return initial
  const profile = { ...initial.profile, ...stored.profile }
  if (!cats.some((cat) => cat.id === profile.catType) || !Number.isFinite(profile.coins) || !Number.isFinite(profile.growth)) return initial
  return {
    ...initial,
    ...stored,
    profile,
    tasks: stored.tasks.filter((task): task is AppTask => Boolean(task && typeof task.id === 'string' && typeof task.title === 'string')),
    sessions: stored.sessions.filter((session): session is FocusSession => Boolean(session && typeof session.id === 'string' && typeof session.plannedSeconds === 'number')).map((session) => ({ ...session, difficulty: session.difficulty === 'hard' ? 'hard' : 'normal' })),
    inventory: { ...initial.inventory, ...(stored.inventory ?? {}) },
    ledger: Array.isArray(stored.ledger) ? stored.ledger : [],
    claimedGrowth: Array.isArray(stored.claimedGrowth) ? stored.claimedGrowth : [],
    notice: null,
  }
}
