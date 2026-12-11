import { useState } from 'react'
import { Check, Gift, Lock, Sparkles } from 'lucide-react'
import { useGame } from '../store/GameStore'
import { levelProgress, unlockedGrowth, growthThresholds } from '../domain/game'
import { Button, CatImage, PageHeading } from '../components/UI'
import { cats } from '../domain/catalog'

export default function GrowthPage({ onBack }: { onBack: () => void }) {
  const { state, claimGrowthReward } = useGame()
  const [opened, setOpened] = useState(false)
  const unlocked = unlockedGrowth(state.profile.growth)
  const nodes = [1, 2, 3, 4, 5]
  const cat = cats.find((entry) => entry.id === state.profile.catType) ?? cats[0]
  const { level, progress, next } = levelProgress(state.profile.growth)
  return <div className="page growth-page">
    <PageHeading eyebrow="GROW TOGETHER" title="成长旅程" subtitle="每一次努力，都在悄悄变成新的风景。" right={<Button variant="quiet" onClick={onBack}>回到小屋 →</Button>} />
    <section className="growth-summary">
      <div className="growth-summary__identity"><div className="growth-summary__cat"><CatImage image={cat.image} alt={state.profile.catName} /></div><div><span>{state.profile.catName}的成长</span><b>LV.{level}</b></div></div>
      <div className="growth-summary__progress"><div className="growth-summary__numbers"><b>{state.profile.growth} <small>EXP</small></b><span>下一等级 {next} EXP</span></div><div className="growth-mini__track"><i style={{ width: `${progress}%` }} /></div><div className="growth-summary__foot"><span>连续打卡 {state.profile.streakDays} 天</span><span>还差 {Math.max(0, next - state.profile.growth)} EXP 升级</span></div></div>
    </section>
    <div className="journey-path">{nodes.map((node, index) => {
      const isUnlocked = node <= unlocked
      const claimed = state.claimedGrowth.includes(node)
      return <article className={`journey-node ${isUnlocked ? 'journey-node--open' : ''} ${claimed ? 'journey-node--claimed' : ''}`} key={node}><div className="journey-node__connector" /><div className="journey-node__marker">{claimed ? <Check size={17} /> : isUnlocked ? <Gift size={18} /> : <Lock size={15} />}</div><div className="journey-node__body"><span className="journey-node__number">{isUnlocked ? '已解锁' : `成长阶段 0${node}`}</span><h3>{node === 1 ? '初次相伴' : node === 2 ? '默契搭档' : node === 3 ? '专注伙伴' : node === 4 ? '成长旅人' : '永远的朋友'}</h3><p>累计 {growthThresholds[node]} EXP · {node === 3 ? '60金币 + 2钻石' : `${node * 25}金币`}奖励</p></div><div className="journey-node__action">{claimed ? <span>已领取</span> : isUnlocked ? <Button onClick={() => { claimGrowthReward(node); setOpened(true) }}>领取奖励</Button> : <span>还差 {Math.max(0, growthThresholds[node] - state.profile.growth)} EXP</span>}</div><span className="journey-node__decor">{['🌱', '🌼', '☁️', '🌿', '🌻'][index]}</span></article>
    })}</div>
    {opened && <div className="reward-pop" role="status"><Sparkles size={18} /> 成长礼物已放进你的钱包 <button aria-label="关闭" onClick={() => setOpened(false)}>×</button></div>}
  </div>
}
