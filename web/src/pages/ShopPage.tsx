import { useEffect, useState } from 'react'
import { ArrowLeft, Check, Shirt, ShoppingBag, Sparkles } from 'lucide-react'
import { itemCategories, items, wearableCategories } from '../domain/catalog'
import { useGame } from '../store/GameStore'
import { Button, PageHeading } from '../components/UI'

export default function ShopPage({ wardrobe = false, onModeChange, onBack }: { wardrobe?: boolean; onModeChange: (mode: 'shop' | 'wardrobe') => void; onBack: () => void }) {
  const { state, purchase, useItem } = useGame()
  const [category, setCategory] = useState<string>(wardrobe ? '裤子' : '快餐')
  const [selectedItem, setSelectedItem] = useState('')
  useEffect(() => {
    setCategory(wardrobe ? '裤子' : '快餐')
    setSelectedItem('')
  }, [wardrobe])
  const visible = items.filter((item) => wardrobe
    ? wearableCategories.includes(item.category as never) && item.category === category
    : item.category === category)
  const selected = items.find((item) => item.id === selectedItem)
  return <div className={`page shop-page ${wardrobe ? 'shop-page--wardrobe' : ''}`}>
    <button className="shop-reference-back" aria-label="返回宠物房" onClick={onBack}><ArrowLeft size={23} /></button>
    {selected && <div className="shop-purchase-overlay" role="presentation">
      <section className="shop-purchase-dialog" role="dialog" aria-modal="true" aria-label={`购买${selected.name}`}>
        <span className={`shop-purchase-dialog__art shop-item__art--${selected.category}`}>{selected.emoji}</span>
        <div className="shop-purchase-dialog__details"><b>名称：{selected.name}</b><span>价格：{selected.currency === 'diamonds' ? '💎' : '🪙'} {selected.price}</span><span>效果：{selected.effect}</span></div>
        <div className="shop-purchase-dialog__actions">
          <button onClick={() => setSelectedItem('')}>取消</button>
          <button onClick={() => { purchase(selected.id); setSelectedItem('') }}>确认</button>
        </div>
      </section>
    </div>}
    <PageHeading eyebrow={wardrobe ? 'YOUR LITTLE COLLECTION' : 'A LITTLE TREAT'} title={wardrobe ? '我的衣橱' : '猫咪小商店'} subtitle={wardrobe ? '用喜欢的小物件，装扮和照顾牠。' : '挑一份小礼物，给今天加点甜。'} />
    <div className="shop-switch"><button className={!wardrobe ? 'is-active' : ''} onClick={() => onModeChange('shop')}><ShoppingBag size={15} /> 商店</button><button className={wardrobe ? 'is-active' : ''} onClick={() => onModeChange('wardrobe')}><Shirt size={15} /> 背包与衣橱</button></div>
    <section className="shop-balance-line"><div className="shop-wallet-mark">🪙</div><div><b>{state.profile.catName}的小钱包</b><span>完成任务和专注，就能赚取更多金币</span></div><div className="shop-balance-line__amounts"><strong>{state.profile.coins}<small> 金币</small></strong><strong className="shop-balance-line__diamonds">💎 {state.profile.diamonds}</strong></div></section>
    <div className="category-tabs">{(wardrobe ? wearableCategories : itemCategories).map((entry) => <button key={entry} className={entry === category ? 'is-active' : ''} onClick={() => setCategory(entry)}>{entry}</button>)}</div>
    {visible.length ? <div className="shop-grid">{visible.map((item) => {
      const quantity = state.inventory[item.id] ?? 0
      const equipped = wearableCategories.includes(item.category as never) && state.profile.equippedItems[item.category as keyof typeof state.profile.equippedItems] === item.id
      return <article className="shop-item" key={item.id}><div className={`shop-item__art shop-item__art--${item.category}`}><span>{item.emoji}</span>{wardrobe && quantity > 0 && <i>×{quantity}</i>}{equipped && <label><Check size={11} /> 已穿戴</label>}</div><div className="shop-item__info"><b>{item.name}</b><span>{item.description}</span></div>{wardrobe ? <Button variant={equipped ? 'secondary' : 'primary'} disabled={equipped} onClick={() => quantity < 1 ? setSelectedItem(item.id) : useItem(item.id)}>{equipped ? '正在使用' : quantity < 1 ? `购买 · ${item.price}${item.currency === 'diamonds' ? '💎' : '🪙'}` : '换上'}</Button> : <Button variant="secondary" onClick={() => setSelectedItem(item.id)}><span>{item.currency === 'diamonds' ? '💎' : '🪙'}</span> {item.price}</Button>}</article>
    })}</div> : <div className="shop-empty"><span>🧺</span><b>背包里还没有这类道具</b><p>去商店挑一件喜欢的小东西吧。</p></div>}
    <div className="shop-tip"><Sparkles size={15} /> 食物提升饱腹感，清洁用品提升清洁度，玩具让心情变好。</div>
  </div>
}
