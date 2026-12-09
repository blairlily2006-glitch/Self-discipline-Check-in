import { useState } from 'react'
import { Check, Gift, Lock, Sparkles } from 'lucide-react'
import { useGame } from '../store/GameStore'
import { unlockedGrowth } from '../domain/game'
import { Button, CatImage, PageHeading } from '../components/UI'
import { cats } from '../domain/catalog'

export default function GrowthPage({ onBack }: { onBack: () => void }) {
  const { state, claimGrowthReward } = useGame()
  const [opened, setOpened] = useState(false)
  const unlocked = unlockedGrowth(state.profile.growth)
  const nodes = [1, 2, 3, 4, 5]
  const cat = cats.find((entry) => entry.id === state.profile.catType) ?? cats[0]
  const level = Math.floor(state.profile.growth / 20) + 1
  const progress = state.profile.growth % 20
  return <div className="page growth-page">
    <img className="reference-screen__image" src={`${import.meta.env.BASE_URL}assets/reference/ref-growth.png`} alt="" aria-hidden="true" />
    <section className="growth-live-profile" aria-label="当前成长状态">
      <CatImage image={cat.image} alt={state.profile.catName} className="growth-live-profile__cat" />
      <div className="growth-live-profile__details">
        <b>{state.profile.nickname}</b>
        <span>Lv.{level}<small>{progress}/20</small></span>
        <i><em style={{ width: `${progress / 20 * 100}%` }} /></i>
        <span className="growth-live-profile__note">{state.profile.catName}已成长 {state.profile.growth} 点</span>
      </div>
    </section>
    <div className="reference-screen__hotspots">
      <button className="reference-hotspot reference-hotspot--back" aria-label="返回宠物房间" onClick={onBack} />
      {nodes.map((node, index) => {
        const isUnlocked = node <= unlocked
        const claimed = state.claimedGrowth.includes(node)
        return <button
          key={node}
          className={`reference-hotspot reference-hotspot--growth-${index + 1}`}
          aria-label={claimed ? `成长奖励${node}已领取` : isUnlocked ? `领取成长奖励${node}` : `成长奖励${node}未解锁`}
          disabled={!isUnlocked || claimed}
          onClick={() => { claimGrowthReward(node); setOpened(true) }}
        />
      })}
    </div>
    <PageHeading eyebrow="GROW TOGETHER" title="成长旅程" subtitle="每一次努力，都在悄悄变成新的风景。" right={<Button variant="quiet" onClick={onBack}>回到小屋 →</Button>} />
    <section className="growth-summary"><div className="growth-summary__cat">🐱</div><div><span>和{state.profile.catName}的成长值</span><b>{state.profile.growth}<small> EXP</small></b></div><div className="growth-summary__progress"><div className="growth-mini__track"><i style={{ width: `${state.profile.growth % 20 / 20 * 100}%` }} /></div><small>距离下一份礼物还差 {20 - state.profile.growth % 20} 点</small></div></section>
    <div className="journey-path">{nodes.map((node, index) => {
      const isUnlocked = node <= unlocked
      const claimed = state.claimedGrowth.includes(node)
      return <article className={`journey-node ${isUnlocked ? 'journey-node--open' : ''} ${claimed ? 'journey-node--claimed' : ''}`} key={node}><div className="journey-node__connector" /><div className="journey-node__marker">{claimed ? <Check size={17} /> : isUnlocked ? <Gift size={18} /> : <Lock size={15} />}</div><div className="journey-node__body"><span className="journey-node__number">MILESTONE 0{node}</span><h3>{node === 1 ? '初次相伴' : node === 2 ? '默契搭档' : node === 3 ? '专注伙伴' : node === 4 ? '成长旅人' : '永远的朋友'}</h3><p>{node * 20} 成长值 · {node * 10} 金币奖励</p></div><div className="journey-node__action">{claimed ? <span>已领取</span> : isUnlocked ? <Button onClick={() => { claimGrowthReward(node); setOpened(true) }}>领取礼物</Button> : <span>尚未解锁</span>}</div><span className="journey-node__decor">{['🌱', '🌼', '☁️', '🌿', '🌻'][index]}</span></article>
    })}</div>
    {opened && <div className="reward-pop" role="status"><Sparkles size={18} /> 成长礼物已放进你的钱包 <button aria-label="关闭" onClick={() => setOpened(false)}>×</button></div>}
  </div>
}
