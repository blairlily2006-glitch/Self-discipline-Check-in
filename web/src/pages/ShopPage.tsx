import { useState } from 'react'
import { Check, Shirt, ShoppingBag, Sparkles } from 'lucide-react'
import { itemCategories, items } from '../domain/catalog'
import { useGame } from '../store/GameStore'
import { Balance, Button, PageHeading } from '../components/UI'

export default function ShopPage({ wardrobe = false, onModeChange }: { wardrobe?: boolean; onModeChange: (mode: 'shop' | 'wardrobe') => void }) {
  const { state, purchase, useItem } = useGame()
  const [category, setCategory] = useState(wardrobe ? '所有' : '快餐')
  const visible = items.filter((item) => wardrobe ? (state.inventory[item.id] ?? 0) > 0 && (category === '所有' || item.category === category) : item.category === category)
  return <div className="page shop-page">
    <PageHeading eyebrow={wardrobe ? 'YOUR LITTLE COLLECTION' : 'A LITTLE TREAT'} title={wardrobe ? '我的衣橱' : '猫咪小商店'} subtitle={wardrobe ? '用喜欢的小物件，装扮和照顾牠。' : '挑一份小礼物，给今天加点甜。'} right={<Balance coins={state.profile.coins} />} />
    <div className="shop-switch"><button className={!wardrobe ? 'is-active' : ''} onClick={() => onModeChange('shop')}><ShoppingBag size={15} /> 商店</button><button className={wardrobe ? 'is-active' : ''} onClick={() => onModeChange('wardrobe')}><Shirt size={15} /> 背包与衣橱</button></div>
    <section className="shop-balance-line"><div className="shop-wallet-mark">🪙</div><div><b>团子的小钱包</b><span>完成任务和专注，就能赚取更多金币</span></div><strong>{state.profile.coins}<small> 金币</small></strong></section>
    <div className="category-tabs">{(wardrobe ? ['所有', ...itemCategories] : itemCategories).map((entry) => <button key={entry} className={entry === category ? 'is-active' : ''} onClick={() => setCategory(entry)}>{entry}</button>)}</div>
    {visible.length ? <div className="shop-grid">{visible.map((item) => {
      const quantity = state.inventory[item.id] ?? 0
      const equipped = state.profile.equippedItem === item.id
      return <article className="shop-item" key={item.id}><div className={`shop-item__art shop-item__art--${item.category}`}><span>{item.emoji}</span>{wardrobe && quantity > 0 && <i>×{quantity}</i>}{equipped && <label><Check size={11} /> 已装备</label>}</div><div className="shop-item__info"><b>{item.name}</b><span>{item.description}</span></div>{wardrobe ? <Button variant={equipped ? 'secondary' : 'primary'} disabled={equipped} onClick={() => useItem(item.id)}>{equipped ? '正在使用' : item.category === '装扮' ? '换上' : `使用 (${quantity})`}</Button> : <Button variant="secondary" onClick={() => purchase(item.id)}><span>🪙</span> {item.price}</Button>}</article>
    })}</div> : <div className="shop-empty"><span>🧺</span><b>背包里还没有这类道具</b><p>去商店挑一件喜欢的小东西吧。</p></div>}
    <div className="shop-tip"><Sparkles size={15} /> 装扮会一直陪着{state.profile.catName}，食物和玩具使用后会增加 1 点成长值。</div>
  </div>
}
