import { useState } from 'react'
import { Brush, Heart, Moon, ShoppingBasket, Sparkles, Sun, Utensils, Waves } from 'lucide-react'
import { cats, items } from '../domain/catalog'
import { useGame } from '../store/GameStore'
import { Balance, Button, CatImage } from '../components/UI'

export default function PetPage({ onShop }: { onShop: (page: string) => void }) {
  const { state, toggleNight, useItem } = useGame()
  const [bubble, setBubble] = useState('')
  const [category, setCategory] = useState('快餐')
  const [showInventory, setShowInventory] = useState(false)
  const cat = cats.find((entry) => entry.id === state.profile.catType) ?? cats[0]
  const available = items.filter((item) => item.category === category && (state.inventory[item.id] ?? 0) > 0)
  const reactCat = () => { setBubble('呼噜呼噜～'); window.setTimeout(() => setBubble(''), 2400) }
  return <div className={`page pet-page ${state.profile.isNight ? 'pet-page--night' : ''}`}>
    <section className={`pet-room ${state.profile.isNight ? 'pet-room--night' : ''}`}>
      <img className="pet-room__scene" src={`${import.meta.env.BASE_URL}assets/room-scene-reference.png`} alt="猫咪趴在温暖的小屋里" /><div className="pet-room__veil" />
      <div className="pet-room__top"><div className="pet-room__title"><b>宠物</b><span><i /> {state.profile.isNight ? '月色正好' : '阳光正暖'} · {state.profile.mood}</span></div><div className="pet-room__tools"><Balance coins={state.profile.coins} /><button className="room-toggle" aria-label={state.profile.isNight ? '切换白天' : '切换夜晚'} onClick={toggleNight}>{state.profile.isNight ? <Sun size={17} /> : <Moon size={17} />}</button></div></div>
      <button className="pet-room__reference-link pet-room__reference-link--wardrobe" aria-label="打开装扮" onClick={() => onShop('wardrobe')}><span>✧</span>装扮</button>
      <button className="pet-room__reference-link pet-room__reference-link--shop" aria-label="打开商店" onClick={() => onShop('shop')}><span>▤</span>商店</button>
      {bubble && <div className="cat-bubble">{bubble}</div>}
      <button className="pet-room__cat-button" onClick={reactCat} aria-label={`摸摸${state.profile.catName}`}><CatImage image={cat.image} alt={state.profile.catName} className={`pet-room__cat ${state.profile.isNight ? 'pet-room__cat--sleep' : ''}`} />{state.profile.equippedItem && <span className="pet-room__wear">{items.find((item) => item.id === state.profile.equippedItem)?.emoji}</span>}</button>
      <div className="pet-room__name"><b>{state.profile.catName}</b><span>{cat.name} · {cat.tag}</span></div>
      <div className="pet-room__actions pet-room__actions--reference">
        <button onClick={reactCat}><span><Heart size={19} fill="currentColor" /></span>心情</button>
        <button onClick={() => { setCategory('快餐'); setShowInventory(true) }}><span><Utensils size={19} /></span>饥饿</button>
        <button onClick={() => { setCategory('清洁'); setShowInventory(true) }}><span><Brush size={19} /></span>清洁</button>
        <button onClick={toggleNight}><span>{state.profile.isNight ? <Sun size={19} /> : <Waves size={19} />}</span>睡眠</button>
      </div>
    </section>
    {showInventory && <div className="inventory-sheet-backdrop" onClick={() => setShowInventory(false)}><section className="inventory-sheet" onClick={(event) => event.stopPropagation()}>
      <div className="pet-inventory-head"><div><span className="eyebrow">背包里的小心意</span><h2>陪 {state.profile.catName} 玩一会儿</h2></div><Button variant="quiet" onClick={() => onShop('shop')}><ShoppingBasket size={15} /> 商店</Button></div>
      <div className="pet-category-tabs">{['快餐', '玩具', '清洁'].map((entry) => <button key={entry} onClick={() => setCategory(entry)} className={category === entry ? 'is-selected' : ''}><span>{entry === '快餐' ? '🥣' : entry === '玩具' ? '🧶' : '🪮'}</span>{entry}</button>)}<button onClick={() => onShop('wardrobe')}><span>👒</span>装扮</button></div>
      {available.length ? <div className="pet-items">{available.map((item) => <button className="pet-item" key={item.id} onClick={() => { useItem(item.id); setBubble(`${state.profile.catName}${item.effect}`); window.setTimeout(() => setBubble(''), 2400) }}><span>{item.emoji}</span><b>{item.name}</b><small>还有 {state.inventory[item.id]} 个</small></button>)}</div> : <button className="pet-empty" onClick={() => onShop('shop')}><Sparkles size={16} /><span>这里还没有道具，去商店挑一件吧。</span><span className="pet-empty__link">逛商店 →</span></button>}
      <div className="pet-level"><div><span>Lv.{Math.floor(state.profile.growth / 20) + 1}</span></div><div className="growth-mini__track"><i style={{ width: `${state.profile.growth % 20 / 20 * 100}%` }} /></div><small>{state.profile.growth % 20} / 20</small></div>
      <button className="inventory-sheet__close" onClick={() => setShowInventory(false)}>收起来</button>
    </section></div>}
  </div>
}
