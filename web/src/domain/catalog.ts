import type { CatalogItem, CatType, WearableCategory } from './types'

export const cats: { id: CatType; name: string; image: string; tag: string }[] = [
  { id: 'black-white', name: '奶牛猫', image: `${import.meta.env.BASE_URL}assets/cat-black-white.png`, tag: '活泼好奇' },
  { id: 'gray', name: '灰猫', image: `${import.meta.env.BASE_URL}assets/CatGray.png`, tag: '温柔安静' },
  { id: 'calico', name: '三花猫', image: `${import.meta.env.BASE_URL}assets/CatCalico.png`, tag: '聪明机灵' },
  { id: 'tuxedo', name: '黑白猫', image: `${import.meta.env.BASE_URL}assets/CatTuxedo.png`, tag: '优雅亲人' },
  { id: 'orange-white', name: '橘白猫', image: `${import.meta.env.BASE_URL}assets/CatOrangeWhite.png`, tag: '热情黏人' },
  { id: 'ginger', name: '橘猫', image: `${import.meta.env.BASE_URL}assets/CatGinger.png`, tag: '贪吃可爱' },
]

export const items: CatalogItem[] = [
  { id: 'lemon', name: '柠檬', category: '快餐', price: 25, emoji: '🍋', description: '酸酸甜甜的小点心', effect: '吃饱啦，好满足' },
  { id: 'apple', name: '青苹果', category: '快餐', price: 25, emoji: '🍏', description: '清爽可口的水果', effect: '吃饱啦，好满足' },
  { id: 'shrimp', name: '皮皮虾', category: '快餐', price: 40, emoji: '🦐', description: '新鲜的小海鲜', effect: '吃饱啦，好满足' },
  { id: 'steak', name: '滋味肉', category: '快餐', price: 80, emoji: '🥩', description: '香喷喷的肉肉', effect: '吃饱啦，好满足' },
  { id: 'roast-chicken', name: '烤羊腿', category: '快餐', price: 95, emoji: '🍗', description: '烤得刚刚好的大餐', effect: '吃饱啦，好满足' },
  { id: 'sandwich', name: '三明治', category: '快餐', price: 100, emoji: '🥪', description: '营养满满的一餐', effect: '吃饱啦，好满足' },
  { id: 'sushi', name: '鲑鱼片', category: '快餐', price: 110, emoji: '🍣', description: '鲜美的鲑鱼料理', effect: '吃饱啦，好满足' },
  { id: 'stew', name: '炖小排', category: '快餐', price: 115, emoji: '🍲', description: '暖呼呼的炖排骨', effect: '吃饱啦，好满足' },
  { id: 'sushi-platter', name: '寿喜烧', category: '快餐', price: 130, emoji: '🍱', description: '丰盛的日式料理', effect: '吃饱啦，好满足' },
  { id: 'pin-brush', name: '针梳', category: '清洁', price: 25, emoji: '🪮', description: '梳理猫咪毛发', effect: '香喷喷的' },
  { id: 'wide-comb', name: '宽齿梳', category: '清洁', price: 25, emoji: '🪮', description: '轻柔梳开毛结', effect: '香喷喷的' },
  { id: 'soft-brush', name: '软毛刷', category: '清洁', price: 40, emoji: '🪥', description: '软毛护理，更舒服', effect: '香喷喷的' },
  { id: 'nail-clipper', name: '指甲剪', category: '清洁', price: 50, emoji: '✂️', description: '修剪小爪爪', effect: '爪爪变干净啦' },
  { id: 'spray', name: '护理喷雾', category: '清洁', price: 55, emoji: '🧴', description: '清新护理猫咪毛发', effect: '香喷喷的' },
  { id: 'shampoo', name: '沐浴露', category: '清洁', price: 60, emoji: '🧴', description: '给猫咪洗个澡', effect: '香喷喷的' },
  { id: 'conditioner', name: '护毛膏', category: '清洁', price: 60, emoji: '🧴', description: '滋润猫咪毛发', effect: '香喷喷的' },
  { id: 'scissors', name: '修毛剪', category: '清洁', price: 60, emoji: '✂️', description: '修整毛发', effect: '香喷喷的' },
  { id: 'paw-glove', name: '梳毛手套', category: '清洁', price: 65, emoji: '🧤', description: '顺手梳理猫咪毛发', effect: '香喷喷的' },
  { id: 'feather-wand', name: '羽毛逗猫棒', category: '玩具', price: 25, emoji: '🪶', description: '轻轻一晃就停不下来', effect: '和你玩得很开心' },
  { id: 'rainbow-wand', name: '彩带逗猫棒', category: '玩具', price: 25, emoji: '🎏', description: '陪猫咪快乐玩耍', effect: '玩得好开心' },
  { id: 'toy-mouse', name: '布艺老鼠', category: '玩具', price: 40, emoji: '🐭', description: '追着小老鼠跑一跑', effect: '玩得好开心' },
  { id: 'bell', name: '铃铛', category: '玩具', price: 50, emoji: '🔔', description: '清脆的玩耍铃声', effect: '玩得好开心' },
  { id: 'yarn', name: '毛球', category: '玩具', price: 55, emoji: '🧶', description: '滚来滚去真有趣', effect: '玩得好开心' },
  { id: 'carrot', name: '萝卜抱枕', category: '玩具', price: 60, emoji: '🥕', description: '软软的抱枕玩具', effect: '玩得好开心' },
  { id: 'track-toy', name: '轨道滚珠玩具', category: '玩具', price: 80, emoji: '🔵', description: '追逐滚珠玩具', effect: '玩得好开心' },
  { id: 'tunnel', name: '猫隧道', category: '玩具', price: 80, emoji: '🟣', description: '钻进隧道探险', effect: '玩得好开心' },
  { id: 'vine-ball', name: '藤编球', category: '玩具', price: 80, emoji: '🧶', description: '天然藤编的小球', effect: '玩得好开心' },
  { id: 'pants-denim', name: '牛仔背带裤', category: '裤子', price: 70, emoji: '👖', description: '软软的牛仔背带裤', effect: '换上新装扮啦' },
  { id: 'top-sweater', name: '奶油毛衣', category: '上衣', price: 80, emoji: '🧥', description: '暖呼呼的奶油色毛衣', effect: '换上新装扮啦' },
  { id: 'shoes-bow', name: '蝴蝶结鞋', category: '鞋子', price: 55, emoji: '🎀', description: '走起路来轻轻响', effect: '换上新装扮啦' },
  { id: 'eyes-star', name: '星星眼镜', category: '眼睛', price: 4, currency: 'diamonds', emoji: '⭐', description: '闪闪发亮的小眼睛', effect: '换上新装扮啦' },
  { id: 'lashes-soft', name: '软萌睫毛', category: '睫毛', price: 3, currency: 'diamonds', emoji: '✨', description: '轻轻一眨就很可爱', effect: '换上新装扮啦' },
  { id: 'hat', name: '小黄帽', category: '帽子', price: 40, emoji: '👒', description: '一顶可爱的小帽子', effect: '换上新装扮啦' },
  { id: 'hat-flower', name: '小花帽', category: '帽子', price: 6, currency: 'diamonds', emoji: '🌼', description: '春天一样的小花帽', effect: '换上新装扮啦' },
]

export const itemCategories = ['快餐', '清洁', '玩具'] as const
export const wearableCategories: WearableCategory[] = ['裤子', '上衣', '鞋子', '眼睛', '睫毛', '帽子']

export function defaultCatName(catType: CatType) {
  return catType === 'ginger' || catType === 'orange-white' ? '团子' : catType === 'black-white' || catType === 'tuxedo' ? '芝麻' : '奶糖'
}
