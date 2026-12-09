import { useEffect, useState } from 'react'
import { ArrowLeft, Check, Shirt, ShoppingBag, Sparkles } from 'lucide-react'
import { itemCategories, items } from '../domain/catalog'
import { useGame } from '../store/GameStore'
import { Balance, Button, PageHeading } from '../components/UI'

export default function ShopPage({ wardrobe = false, onModeChange, onBack }: { wardrobe?: boolean; onModeChange: (mode: 'shop' | 'wardrobe') => void; onBack: () => void }) {
  const { state, purchase, useItem } = useGame()
  const [category, setCategory] = useState(wardrobe ? '所有' : '快餐')
  const [selectedItem, setSelectedItem] = useState('')
  const [wardrobeSelection, setWardrobeSelection] = useState('')
  useEffect(() => {
    setCategory(wardrobe ? '所有' : '快餐')
    setSelectedItem('')
    setWardrobeSelection('')
  }, [wardrobe])
  const visible = items.filter((item) => wardrobe
    ? item.category === '装扮' && (category === '所有' || item.category === category)
    : item.category === category)
  const selected = items.find((item) => item.id === selectedItem)
  const referenceImage = wardrobe ? 'ref-pet-16.png' : `ref-pet-${category === '清洁' ? '18' : category === '玩具' ? '19' : '17'}.png`
  const wardrobeItem = items.find((item) => item.id === wardrobeSelection)
  return <div className={`page shop-page ${wardrobe ? 'shop-page--wardrobe' : ''}`}>
    <img className="shop-reference-image" src={`${import.meta.env.BASE_URL}assets/reference/${referenceImage}`} alt="" aria-hidden="true" />
    <button className="shop-reference-back" aria-label="返回宠物房" onClick={onBack}><ArrowLeft size={23} /></button>
    <div className="shop-live-balance"><Balance coins={state.profile.coins} /></div>
    {!wardrobe && !selected && <div className="shop-reference-items">{visible.map((item, index) => <button key={item.id} aria-label={`${item.name}，${item.price}金币`} onClick={() => setSelectedItem(item.id)} style={{ gridColumn: `${index % 3 + 1}`, gridRow: `${Math.floor(index / 3) + 1}` }} />)}</div>}
    {wardrobe && <>
      <div className="wardrobe-reference-tabs">{['装扮', '帽子', '鞋子', '配饰', '眼镜', '收藏'].map((entry, index) => <button key={entry} aria-label={`选择${entry}分类`} className={index === 1 ? 'is-selected' : ''} onClick={() => setWardrobeSelection(visible[0]?.id ?? '')} />)}</div>
      <div className="wardrobe-reference-items">{[0, 1, 2, 3].map((index) => {
        const item = visible[index]
        return <button key={item?.id ?? index} aria-label={item ? `预览${item.name}` : '暂无装扮'} disabled={!item} className={item && wardrobeSelection === item.id ? 'is-selected' : ''} onClick={() => item && setWardrobeSelection(item.id)}>{item && <><span>{item.emoji}</span>{(state.inventory[item.id] ?? 0) > 0 && <i>✓</i>}{state.inventory[item.id] === 0 && <small>🪙 {item.price}</small>}</>}</button>
      })}</div>
      {wardrobeItem && <button className="wardrobe-reference-wear" aria-label={(state.inventory[wardrobeItem.id] ?? 0) > 0 ? `装备${wardrobeItem.name}` : `购买${wardrobeItem.name}`} onClick={() => {
        if ((state.inventory[wardrobeItem.id] ?? 0) > 0) useItem(wardrobeItem.id)
        else setSelectedItem(wardrobeItem.id)
      }}>{(state.inventory[wardrobeItem.id] ?? 0) > 0 ? (state.profile.equippedItem === wardrobeItem.id ? '正在使用' : '换上') : `🪙 ${wardrobeItem.price}`}</button>}
    </>}
    {!wardrobe && <div className="shop-reference-tabs">{['快餐', '清洁', '玩具'].map((entry) => <button key={entry} aria-label={`切换${entry}分类`} onClick={() => setCategory(entry)} />)}</div>}
    {selected && <div className="shop-purchase-overlay" role="presentation">
      <section className="shop-purchase-dialog" role="dialog" aria-modal="true" aria-label={`购买${selected.name}`}>
        <span className={`shop-purchase-dialog__art shop-item__art--${selected.category}`}>{selected.emoji}</span>
        <div className="shop-purchase-dialog__details"><b>名称：{selected.name}</b><span>价格：🪙 {selected.price}</span><span>效果：{selected.effect}</span></div>
        <div className="shop-purchase-dialog__actions">
          <button onClick={() => setSelectedItem('')}>取消</button>
          <button onClick={() => { purchase(selected.id); setSelectedItem('') }}>确认</button>
        </div>
      </section>
    </div>}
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
