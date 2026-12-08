import { useState } from 'react'
import type { CatType } from '../domain/types'
import { useGame } from '../store/GameStore'

const adoptionCats: { id: CatType; name: string; image: string }[] = [
  { id: 'calico', name: '三花猫', image: 'adoption-cat-1.png' },
  { id: 'black-white', name: '奶牛猫', image: 'adoption-cat-2.png' },
  { id: 'gray', name: '小狸花', image: 'adoption-cat-3.png' },
  { id: 'orange-white', name: '长毛白猫', image: 'adoption-cat-4.png' },
  { id: 'tuxedo', name: '灰狸花', image: 'adoption-cat-5.png' },
  { id: 'ginger', name: '大金橘', image: 'adoption-cat-6.png' },
]

export default function OnboardingPage() {
  const { adopt } = useGame()
  const [started, setStarted] = useState(false)
  const [index, setIndex] = useState(0)
  const selected = adoptionCats[index]
  const assetBase = `${import.meta.env.BASE_URL}assets/`

  return <main className={`onboarding-reference ${started ? 'is-adopting' : 'is-splash'}`}>
    <img
      className="onboarding-reference__image"
      src={`${assetBase}${started ? selected.image : 'adoption-splash.png'}`}
      alt={started ? `${selected.name}领养页面` : 'MaoMemento 启动页面'}
    />
    {!started ? <button
      className="onboarding-reference__start"
      aria-label="开始选择猫咪"
      onClick={() => setStarted(true)}
    /> : <>
      <button
        className="onboarding-reference__previous"
        aria-label="上一只猫咪"
        onClick={() => setIndex((current) => (current + adoptionCats.length - 1) % adoptionCats.length)}
      />
      <button
        className="onboarding-reference__next"
        aria-label="下一只猫咪"
        onClick={() => setIndex((current) => (current + 1) % adoptionCats.length)}
      />
      <button
        className="onboarding-reference__confirm"
        aria-label={`确认领养${selected.name}`}
        onClick={() => adopt(selected.id)}
      />
    </>}
  </main>
}
