import { useState } from 'react'
import { ArrowLeft, ArrowRight, Heart, Sparkles } from 'lucide-react'
import { cats } from '../domain/catalog'
import { useGame } from '../store/GameStore'
import { Button, Brand, CatImage } from '../components/UI'

export default function OnboardingPage() {
  const { state, adopt } = useGame()
  const [index, setIndex] = useState(() => Math.max(0, cats.findIndex((entry) => entry.id === state.profile.catType)))
  const cat = cats[index]
  return <main className="onboarding">
    <div className="onboarding__brand"><Brand /><div className="onboarding__step">01 <span>/ 02</span></div></div>
    <section className="adoption">
      <div className="adoption__copy"><span className="eyebrow"><Sparkles size={14} /> 一場溫暖的相遇</span><h1>選一位<br /><em>陪伴你的夥伴</em></h1><p>從今天起，專注與成長的每一步，<br className="desktop-break" />都會有牠在身邊。</p>
        <div className="adoption__dots">{cats.map((entry, i) => <button key={entry.id} aria-label={`選擇${entry.name}`} aria-pressed={i === index} className={i === index ? 'is-active' : ''} onClick={() => setIndex(i)} />)}</div>
        <div className="adoption__controls"><button className="arrow-button" aria-label="上一隻貓咪" onClick={() => setIndex((index + cats.length - 1) % cats.length)}><ArrowLeft size={18} /></button><span>{String(index + 1).padStart(2, '0')} <small>/ 06</small></span><button className="arrow-button" aria-label="下一隻貓咪" onClick={() => setIndex((index + 1) % cats.length)}><ArrowRight size={18} /></button></div>
        <Button className="adoption__confirm" onClick={() => adopt(cat.id)}><Heart size={17} fill="currentColor" /> 和{cat.name}一起回家</Button>
        <span className="adoption__note">這會是你們故事的第一頁</span>
      </div>
      <div className="adoption__art"><div className="sun-doodle" /><div className="adoption__cat-wrap"><CatImage image={cat.image} alt={cat.name} className="adoption__cat" /></div><div className="adoption__nameplate"><b>{cat.name}</b><span>{cat.tag}</span></div><span className="sparkle sparkle--one">✦</span><span className="sparkle sparkle--two">✧</span><div className="adoption__ground" /></div>
    </section>
  </main>
}
