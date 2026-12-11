import { useState } from 'react'
import { ArrowLeft, Brush, Heart, Moon, ShoppingBasket, Sparkles, Sun, Utensils, Waves, X } from 'lucide-react'
import { cats, items } from '../domain/catalog'
import { levelProgress } from '../domain/game'
import { useGame } from '../store/GameStore'
import { Balance, Button, CatImage } from '../components/UI'

export default function PetPage({ view, onViewChange, onShop }: { view: string; onViewChange: (view: string) => void; onShop: (page: string) => void }) {
  const { state, toggleNight, useItem, notify } = useGame()
  const [bubble, setBubble] = useState('')
  const [category, setCategory] = useState('快餐')
  const [showInventory, setShowInventory] = useState(false)
  const [showMood, setShowMood] = useState(false)
  const cat = cats.find((entry) => entry.id === state.profile.catType) ?? cats[0]
  const categoryItems = items.filter((item) => item.category === category)
  const statusValues = view === 'hunger' ? state.profile.hunger : view === 'cleaning' ? state.profile.cleanliness : state.profile.happiness
  const statusLabel = view === 'hunger' ? '饱腹感' : view === 'cleaning' ? '清洁度' : '心情'
  const available = categoryItems.filter((item) => (state.inventory[item.id] ?? 0) > 0)
  const reactCat = (message = '呼噜呼噜～') => { setBubble(message); window.setTimeout(() => setBubble(''), 2400) }
  const statusScreen: Record<string, string> = { mood: '3', hunger: '4', cleaning: '5', sleep: state.profile.isNight ? '9' : '10' }
  if (view !== 'room') {
    const image = statusScreen[view] ?? '3'
    return <div className={`page pet-status-page pet-status-page--${view}`}>
      <img src={`${import.meta.env.BASE_URL}assets/reference/ref-pet-${image}.png`} alt="" aria-hidden="true" />
      <button className="pet-status-back" aria-label="返回宠物房" onClick={() => onViewChange('room')}><ArrowLeft size={22} /></button>
      {view !== 'sleep' && <div className="pet-status-live" aria-live="polite"><b>{statusLabel}</b><div><i style={{ width: `${statusValues}%` }} /></div><span>{statusValues} / 100</span></div>}
      {view === 'sleep' && <button className="pet-status-action" aria-label={state.profile.isNight ? '叫醒猫咪' : '让猫咪休息'} onClick={toggleNight} />}
      {(view === 'mood' || view === 'hunger' || view === 'cleaning') && <div className="pet-status-items">
        {categoryItems.slice(0, 9).map((item, index) => <button key={item.id} aria-label={`${item.name}${(state.inventory[item.id] ?? 0) > 0 ? '，使用' : '，库存不足'}`} style={{ left: `${index % 5 * 20}%`, top: `${Math.floor(index / 5) * 50}%` }} onClick={() => {
          if ((state.inventory[item.id] ?? 0) > 0) {
            const currentValue = view === 'hunger' ? state.profile.hunger : view === 'cleaning' ? state.profile.cleanliness : state.profile.happiness
            if (currentValue >= 100) {
              notify(`${statusLabel}已经满了，先留着这件用品吧。`)
              return
            }
            useItem(item.id)
            const amount = Math.min(20, 100 - currentValue)
            reactCat(amount > 0 ? `${state.profile.catName}${item.effect} · ${statusLabel} +${amount}` : `${statusLabel}已经满满的啦`)
          } else {
            notify(`背包里还没有${item.name}，可以从商店带一件回来。`)
          }
        }} />
      )}
      </div>}
      {view !== 'sleep' && <button className="pet-status-shop-link" onClick={() => onShop('shop')}>去商店补充用品 <span>→</span></button>}
      {bubble && <div className="cat-bubble" role="status" aria-live="polite">{bubble}</div>}
    </div>
  }
  return <div className={`page pet-page ${state.profile.isNight ? 'pet-page--night' : ''}`}>
    <section className={`pet-room ${state.profile.isNight ? 'pet-room--night' : ''}`}>
      <img className="pet-room__scene" src={`${import.meta.env.BASE_URL}assets/room-scene-reference.png`} alt="猫咪趴在温暖的小屋里" /><div className="pet-room__veil" />
      <div className="pet-room__top"><div className="pet-room__title"><b>宠物</b><span><i /> {state.profile.isNight ? '月色正好' : '阳光正暖'} · {state.profile.mood}</span></div><div className="pet-room__tools"><Balance coins={state.profile.coins} /><button className="room-tool-button" aria-label="打开状态详情" onClick={() => setShowMood(true)}><Heart size={16} /></button><button className="room-tool-button" aria-label="打开背包" onClick={() => setShowInventory(true)}><ShoppingBasket size={16} /></button><button className="room-toggle" aria-label={state.profile.isNight ? '切换白天' : '切换夜晚'} onClick={toggleNight}>{state.profile.isNight ? <Sun size={17} /> : <Moon size={17} />}</button></div></div>
      <button className="pet-room__reference-link pet-room__reference-link--wardrobe" aria-label="打开装扮" onClick={() => onShop('wardrobe')}><span>✧</span>装扮</button>
      <button className="pet-room__reference-link pet-room__reference-link--shop" aria-label="打开商店" onClick={() => onShop('shop')}><span>▤</span>商店</button>
      {bubble && <div className="cat-bubble" role="status" aria-live="polite">{bubble}</div>}
      <button className="pet-room__cat-button" onClick={() => reactCat()} aria-label={`摸摸${state.profile.catName}`}><CatImage image={cat.image} alt={state.profile.catName} className={`pet-room__cat ${state.profile.isNight ? 'pet-room__cat--sleep' : ''}`} />{Object.values(state.profile.equippedItems).map((itemId) => <span key={itemId} className="pet-room__wear">{items.find((item) => item.id === itemId)?.emoji}</span>)}</button>
      <div className="pet-room__name"><b>{state.profile.catName}</b><span>{cat.name} · {cat.tag}</span></div>
      <div className="pet-room__actions pet-room__actions--reference">
        <button onClick={() => { setCategory('玩具'); onViewChange('mood') }}><span><Heart size={19} fill="currentColor" /></span>心情</button>
        <button onClick={() => { setCategory('快餐'); onViewChange('hunger') }}><span><Utensils size={19} /></span>饥饿</button>
        <button onClick={() => { setCategory('清洁'); onViewChange('cleaning') }}><span><Brush size={19} /></span>清洁</button>
        <button onClick={() => onViewChange('sleep')}><span>{state.profile.isNight ? <Sun size={19} /> : <Waves size={19} />}</span>睡眠</button>
      </div>
    </section>
    {showMood && <div className="inventory-sheet-backdrop" onClick={() => setShowMood(false)}><section className="inventory-sheet pet-mood-sheet" role="dialog" aria-modal="true" aria-label="猫咪状态" onClick={(event) => event.stopPropagation()}>
      <div className="pet-inventory-head"><div><span className="eyebrow">今天的陪伴状态</span><h2>{state.profile.catName}现在感觉怎么样？</h2></div><button className="icon-button" aria-label="关闭状态" onClick={() => setShowMood(false)}><X size={18} /></button></div>
      <div className="pet-mood-sheet__status"><span><Heart size={17} fill="currentColor" /> 心情</span><b>{state.profile.mood} · {state.profile.happiness}/100</b></div>
      <div className="pet-mood-sheet__status"><span><Utensils size={17} /> 饱腹感</span><b>{state.profile.hunger}/100</b></div>
      <div className="pet-mood-sheet__status"><span><Brush size={17} /> 清洁度</span><b>{state.profile.cleanliness}/100</b></div>
      <div className="pet-mood-sheet__status"><span>成长等级</span><b>Lv.{levelProgress(state.profile.growth).level} · {state.profile.growth} EXP</b></div>
      <div className="pet-mood-sheet__status"><span>一起完成</span><b>{state.profile.completedTasks} 个任务</b></div>
      <Button onClick={() => { setShowMood(false); reactCat(`${state.profile.catName}开心地蹭了蹭你～`) }}>摸摸 {state.profile.catName}</Button>
    </section></div>}
    {showInventory && <div className="inventory-sheet-backdrop" onClick={() => setShowInventory(false)}><section className="inventory-sheet" onClick={(event) => event.stopPropagation()}>
      <div className="pet-inventory-head"><div><span className="eyebrow">背包里的小心意</span><h2>陪 {state.profile.catName} 玩一会儿</h2></div><Button variant="quiet" onClick={() => onShop('shop')}><ShoppingBasket size={15} /> 商店</Button></div>
      <div className="pet-category-tabs">{['快餐', '玩具', '清洁'].map((entry) => <button key={entry} onClick={() => setCategory(entry)} className={category === entry ? 'is-selected' : ''}><span>{entry === '快餐' ? '🥣' : entry === '玩具' ? '🧶' : '🪮'}</span>{entry}</button>)}<button onClick={() => onShop('wardrobe')}><span>👒</span>装扮</button></div>
      {available.length ? <div className="pet-items">{available.map((item) => <button className="pet-item" key={item.id} onClick={() => { useItem(item.id); setBubble(`${state.profile.catName}${item.effect}`); window.setTimeout(() => setBubble(''), 2400) }}><span>{item.emoji}</span><b>{item.name}</b><small>还有 {state.inventory[item.id]} 个</small></button>)}</div> : <button className="pet-empty" onClick={() => onShop('shop')}><Sparkles size={16} /><span>这里还没有道具，去商店挑一件吧。</span><span className="pet-empty__link">逛商店 →</span></button>}
      <div className="pet-level"><div><span>Lv.{levelProgress(state.profile.growth).level}</span></div><div className="growth-mini__track"><i style={{ width: `${levelProgress(state.profile.growth).progress}%` }} /></div><small>{state.profile.growth} EXP</small></div>
      <button className="inventory-sheet__close" onClick={() => setShowInventory(false)}>收起来</button>
    </section></div>}
  </div>
}
