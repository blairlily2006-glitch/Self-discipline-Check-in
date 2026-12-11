export type CatType = 'black-white' | 'gray' | 'calico' | 'tuxedo' | 'orange-white' | 'ginger'
export type WearableCategory = '裤子' | '上衣' | '鞋子' | '眼睛' | '睫毛' | '帽子'
export type ItemCategory = '快餐' | '玩具' | '清洁' | WearableCategory

export interface Profile {
  nickname: string
  catName: string
  catType: CatType
  hasAdopted: boolean
  coins: number
  diamonds: number
  growth: number
  completedTasks: number
  totalFocusSeconds: number
  streakDays: number
  lastActivityDate: string
  mood: string
  hunger: number
  cleanliness: number
  happiness: number
  equippedItems: Partial<Record<WearableCategory, string>>
  /** Kept for migration from the first web prototype. */
  equippedItem: string
  isNight: boolean
}

export interface AppTask {
  id: string
  title: string
  category: string
  focusLevel: string
  createdAt: number
  completedAt: number | null
}

export type FocusStatus = 'running' | 'paused' | 'completed' | 'interrupted'

export interface FocusSession {
  id: string
  startedAt: number
  segmentStartedAt: number
  plannedSeconds: number
  remainingWhenPaused: number
  actualSeconds: number
  pausedAt: number | null
  status: FocusStatus
  taskTitle: string
  difficulty: 'normal' | 'hard'
}

export interface WalletEntry {
  transactionKey: string
  amount: number
  reason: string
  createdAt: number
}

export interface GameState {
  schemaVersion: 1
  profile: Profile
  tasks: AppTask[]
  sessions: FocusSession[]
  inventory: Record<string, number>
  ledger: WalletEntry[]
  claimedGrowth: number[]
  notice: string | null
}

export type GameAction =
  | { type: 'profile/adopt'; catType: CatType }
  | { type: 'profile/update'; nickname: string; catName: string }
  | { type: 'room/toggle-night' }
  | { type: 'task/save'; task: AppTask }
  | { type: 'task/delete'; id: string }
  | { type: 'task/complete'; id: string; now: number }
  | { type: 'focus/start'; id: string; plannedSeconds: number; taskTitle: string; difficulty?: 'normal' | 'hard'; now: number }
  | { type: 'focus/pause'; id: string; now: number }
  | { type: 'focus/resume'; id: string; now: number }
  | { type: 'focus/finish'; id: string; interrupted: boolean; now: number }
  | { type: 'focus/reconcile'; now: number }
  | { type: 'shop/purchase'; itemId: string; transactionId: string; now: number }
  | { type: 'shop/use'; itemId: string; now: number }
  | { type: 'growth/claim'; node: number; now: number }
  | { type: 'notice/show'; message: string }
  | { type: 'notice/dismiss' }

export interface CatalogItem {
  id: string
  name: string
  category: ItemCategory
  price: number
  currency?: 'coins' | 'diamonds'
  emoji: string
  description: string
  effect: string
}
