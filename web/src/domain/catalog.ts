import type { CatalogItem, CatType } from './types'

export const cats: { id: CatType; name: string; image: string; tag: string }[] = [
  { id: 'black-white', name: '奶牛猫', image: `${import.meta.env.BASE_URL}assets/cat-black-white.png`, tag: '活泼好奇' },
  { id: 'gray', name: '灰猫', image: `${import.meta.env.BASE_URL}assets/CatGray.png`, tag: '温柔安静' },
  { id: 'calico', name: '三花猫', image: `${import.meta.env.BASE_URL}assets/CatCalico.png`, tag: '聪明机灵' },
  { id: 'tuxedo', name: '黑白猫', image: `${import.meta.env.BASE_URL}assets/CatTuxedo.png`, tag: '优雅亲人' },
  { id: 'orange-white', name: '橘白猫', image: `${import.meta.env.BASE_URL}assets/CatOrangeWhite.png`, tag: '热情黏人' },
  { id: 'ginger', name: '橘猫', image: `${import.meta.env.BASE_URL}assets/CatGinger.png`, tag: '贪吃可爱' },
]

export const items: CatalogItem[] = [
  { id: 'fish', name: '鲜鱼罐头', category: '快餐', price: 8, emoji: '🐟', description: '团子的最爱', effect: '吃饱啦，好满足' },
  { id: 'milk', name: '暖暖牛奶', category: '快餐', price: 12, emoji: '🥛', description: '一杯香浓牛奶', effect: '喝完牛奶，心情真好' },
  { id: 'ball', name: '毛线球', category: '玩具', price: 18, emoji: '🧶', description: '陪猫咪玩一会儿', effect: '玩得好开心' },
  { id: 'feather', name: '羽毛逗猫棒', category: '玩具', price: 24, emoji: '🪶', description: '轻轻一晃就停不下来', effect: '和你玩得很开心' },
  { id: 'brush', name: '软毛梳', category: '清洁', price: 20, emoji: '🪮', description: '梳理毛发，更舒服', effect: '香喷喷的' },
  { id: 'wipes', name: '爪爪湿巾', category: '清洁', price: 14, emoji: '🧻', description: '擦干净小爪爪', effect: '爪爪变干净啦' },
  { id: 'hat', name: '小黄帽', category: '装扮', price: 40, emoji: '👒', description: '一顶可爱的小帽子', effect: '换上新装扮啦' },
]

export const itemCategories = ['快餐', '玩具', '清洁', '装扮'] as const

export function defaultCatName(catType: CatType) {
  return catType === 'ginger' || catType === 'orange-white' ? '团子' : catType === 'black-white' || catType === 'tuxedo' ? '芝麻' : '奶糖'
}
