import { cats, defaultCatName, items } from './catalog'
import type { AppTask, FocusSession, GameAction, GameState, Profile, WalletEntry, WearableCategory } from './types'

const initialProfile: Profile = {
  nickname: '小主人',
  catName: '团子',
  catType: 'ginger',
  hasAdopted: false,
  coins: 120,
  diamonds: 12,
  growth: 0,
  completedTasks: 0,
  totalFocusSeconds: 0,
  streakDays: 0,
  lastActivityDate: '',
  mood: '心情不错',
  hunger: 60,
  cleanliness: 60,
  happiness: 60,
  equippedItems: {},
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

export const growthThresholds = [0, 30, 80, 150, 240, 360]

export function levelForGrowth(growth: number) {
  return growthThresholds.reduce((level, threshold, index) => growth >= threshold ? index + 1 : level, 1)
}

export function unlockedGrowth(growth: number) {
  return Math.min(5, Math.max(0, levelForGrowth(growth) - 1))
}

export function levelProgress(growth: number) {
  const level = levelForGrowth(growth)
  const current = growthThresholds[level - 1]
  const next = growthThresholds[level] ?? current + 120
  return { level, current, next, progress: Math.min(100, Math.round(((growth - current) / (next - current)) * 100)) }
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
      const activityDate = new Date(action.now).toISOString().slice(0, 10)
      const previousDate = next.profile.lastActivityDate
      const yesterday = new Date(action.now - 86400000).toISOString().slice(0, 10)
      const streakDays = previousDate === yesterday ? next.profile.streakDays + 1 : previousDate === activityDate ? next.profile.streakDays : 1
      next = { ...next, profile: { ...next.profile, growth: next.profile.growth + 10, completedTasks: next.profile.completedTasks + 1, streakDays, lastActivityDate: activityDate } }
      next = addLedger(next, { transactionKey: `task-${task.id}`, amount: 20, reason: '任务完成奖励', createdAt: action.now })
      return notice(next, '任务完成！获得 20 金币和 10 EXP')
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
        const coins = session.difficulty === 'hard' ? 35 : Math.max(10, Math.floor(session.plannedSeconds / 300) * 5)
        const growth = session.difficulty === 'hard' ? 16 : Math.max(5, Math.floor(session.plannedSeconds / 300) * 3)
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
      const currency = item.currency ?? 'coins'
      const balance = state.profile[currency]
      if (balance < item.price) return notice(state, `${currency === 'diamonds' ? '钻石' : '金币'}不够，先完成任务赚取奖励吧。`)
      let next = currency === 'coins'
        ? addLedger(state, { transactionKey: action.transactionId, amount: -item.price, reason: `购买${item.name}`, createdAt: action.now })
        : { ...state, profile: { ...state.profile, diamonds: state.profile.diamonds - item.price }, ledger: [{ transactionKey: action.transactionId, amount: 0, reason: `购买${item.name}`, createdAt: action.now }, ...state.ledger] }
      if (next === state) return state
      next = { ...next, inventory: { ...next.inventory, [item.id]: (next.inventory[item.id] ?? 0) + 1 } }
      return notice(next, `${item.name}已放入背包`)
    }
    case 'shop/use': {
      const item = items.find((entry) => entry.id === action.itemId)
      if (!item) return state
      const quantity = state.inventory[item.id] ?? 0
      if (quantity < 1) return notice(state, '背包里没有这件道具了。')
      const isWearable = ['裤子', '上衣', '鞋子', '眼睛', '睫毛', '帽子'].includes(item.category)
      const currentStatus = item.category === '快餐' ? state.profile.hunger
        : item.category === '清洁' ? state.profile.cleanliness
          : item.category === '玩具' ? state.profile.happiness : 0
      if (!isWearable && currentStatus >= 100) {
        const statusName = item.category === '快餐' ? '饱腹感' : item.category === '清洁' ? '清洁度' : '心情'
        return notice(state, `${statusName}已经满了，先留着这件用品吧。`)
      }
      const statusChange = isWearable ? {} : item.category === '快餐'
        ? { hunger: Math.min(100, state.profile.hunger + 20) }
        : item.category === '清洁'
          ? { cleanliness: Math.min(100, state.profile.cleanliness + 20) }
          : { happiness: Math.min(100, state.profile.happiness + 20) }
      const updatedStatus = item.category === '快餐' ? '吃饱啦，好满足'
        : item.category === '清洁' ? '香喷喷的，舒服多啦'
          : item.category === '玩具' ? '和你玩得很开心' : state.profile.mood
      return notice({
        ...state,
        inventory: isWearable ? state.inventory : { ...state.inventory, [item.id]: quantity - 1 },
        profile: {
          ...state.profile,
          ...statusChange,
          equippedItem: isWearable ? item.id : state.profile.equippedItem,
          equippedItems: isWearable ? { ...state.profile.equippedItems, [item.category as WearableCategory]: item.id } : state.profile.equippedItems,
          mood: updatedStatus,
          growth: state.profile.growth + (isWearable ? 0 : 1),
        },
      }, `${state.profile.catName}${item.effect}`)
    }
    case 'growth/claim': {
      const node = Math.floor(action.node)
      if (node < 1 || node > unlockedGrowth(state.profile.growth) || state.claimedGrowth.includes(node)) return notice(state, '这个奖励还未解锁，或已经领取过了。')
      let next = { ...state, claimedGrowth: [...state.claimedGrowth, node].sort((a, b) => a - b) }
      const reward = node === 3 ? { coins: 60, diamonds: 2 } : { coins: node * 25, diamonds: 0 }
      next = addLedger(next, { transactionKey: `growth-${node}`, amount: reward.coins, reason: '成长路线奖励', createdAt: action.now })
      next = { ...next, profile: { ...next.profile, diamonds: next.profile.diamonds + reward.diamonds } }
      return notice(next, `成长奖励已领取：${reward.coins} 金币${reward.diamonds ? `和 ${reward.diamonds} 钻石` : ''}`)
    }
    case 'notice/show':
      return notice(state, action.message)
    case 'notice/dismiss':
      return state.notice ? { ...state, notice: null } : state
  }
}

export function validateState(value: unknown): GameState {
  const initial = createInitialState()
  if (!value || typeof value !== 'object') return initial
  const stored = value as Partial<GameState>
  if (stored.schemaVersion !== 1 || !stored.profile || !Array.isArray(stored.tasks) || !Array.isArray(stored.sessions)) return initial
  const profile = {
    ...initial.profile,
    ...stored.profile,
    hunger: Number.isFinite(stored.profile.hunger) ? stored.profile.hunger : initial.profile.hunger,
    cleanliness: Number.isFinite(stored.profile.cleanliness) ? stored.profile.cleanliness : initial.profile.cleanliness,
    happiness: Number.isFinite(stored.profile.happiness) ? stored.profile.happiness : initial.profile.happiness,
    equippedItems: { ...(stored.profile.equippedItems ?? {}) },
  }
  if (profile.equippedItem && Object.keys(profile.equippedItems).length === 0) profile.equippedItems = { 帽子: profile.equippedItem }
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
