import { useEffect, useState } from 'react'
import { ArrowLeft, Hand, Pause, Play, RotateCcw, ShieldCheck, Square, Timer } from 'lucide-react'
import { cats } from '../domain/catalog'
import { remainingSeconds } from '../domain/game'
import { useGame } from '../store/GameStore'
import { Button, CatImage } from '../components/UI'

function clock(seconds: number) {
  const value = Math.max(0, seconds)
  return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`
}

export default function FocusPage({ onBack, taskTitle }: { onBack: () => void; taskTitle?: string }) {
  const { state, startFocus, pauseFocus, resumeFocus, finishFocus } = useGame()
  const [tick, setTick] = useState(Date.now())
  const [minutes, setMinutes] = useState(25)
  const [difficulty, setDifficulty] = useState<'normal' | 'hard'>('normal')
  const taskId = state.tasks.find((task) => task.title === taskTitle && task.completedAt === null)?.id ?? ''
  const [dismissedOutcomeId, setDismissedOutcomeId] = useState<string | null>(null)
  useEffect(() => {
    const timer = window.setInterval(() => setTick(Date.now()), 250)
    return () => window.clearInterval(timer)
  }, [])
  const session = state.sessions.find((entry) => entry.status === 'running' || entry.status === 'paused')
  const outcome = state.sessions[0] && state.sessions[0].status !== 'running' && state.sessions[0].status !== 'paused' ? state.sessions[0] : null
  useEffect(() => {
    if (session?.status === 'running' && remainingSeconds(session, tick) === 0) finishFocus(session.id, false)
  }, [finishFocus, session, tick])
  const remaining = session ? remainingSeconds(session, tick) : minutes * 60
  const progress = session ? 1 - remaining / session.plannedSeconds : 0
  const cat = cats.find((entry) => entry.id === state.profile.catType) ?? cats[0]
  const selectedTask = state.tasks.find((task) => task.id === taskId)
  const isActive = session !== undefined
  const difficultyStep = !isActive && !outcome
  return <main className="focus-page">
    <header className="focus-header"><button className="icon-button" aria-label="返回" onClick={onBack}><ArrowLeft size={19} /></button><span>{difficultyStep ? '任务难度' : isActive ? '专注中' : '专注计时'}</span><span className="focus-header__right">{difficultyStep ? '' : '与你的猫咪一起'}</span></header>
    {outcome && !isActive && outcome.id !== dismissedOutcomeId && <div className={`focus-outcome ${outcome.status === 'completed' ? 'focus-outcome--success' : ''}`}><span>{outcome.status === 'completed' ? '✨' : '🌿'}</span><div><b>{outcome.status === 'completed' ? '太棒了，专注完成！' : '这次专注结束啦'}</b><small>和{state.profile.catName}一起专注了 {Math.floor(outcome.actualSeconds / 60)} 分钟</small></div><button aria-label="关闭结果" onClick={() => setDismissedOutcomeId(outcome.id)}>✓</button></div>}
    {difficultyStep ? <section className="focus-difficulty" aria-label="选择专注模式">
      <button className={`focus-difficulty__option ${difficulty === 'normal' ? 'is-selected' : ''}`} onClick={() => setDifficulty('normal')} aria-pressed={difficulty === 'normal'}>
        <b>普通模式</b><span><Hand size={15} /> 支持暂停，长按 5 秒结束</span><span><Timer size={15} /> 中途退出无惩罚，已有时长、奖励保留</span>
      </button>
      <button className={`focus-difficulty__option focus-difficulty__option--hard ${difficulty === 'hard' ? 'is-selected' : ''}`} onClick={() => setDifficulty('hard')} aria-pressed={difficulty === 'hard'}>
        <b>困难模式 <i>应用管控</i></b><span><Hand size={15} /> 无法暂停，开启应用管控</span><span><Timer size={15} /> 完成本轮 +20 金币</span><span><ShieldCheck size={15} /> 提前结束，无额外金币，仅基础奖励</span>
      </button>
      <Button className="focus-start" onClick={() => startFocus(minutes * 60, selectedTask?.title || taskTitle || '自由专注', difficulty)}>确认难度</Button>
    </section> : <section className="timer-stage"><div className="timer-halo" /><div className="timer-ring" style={{ '--progress': `${progress * 360}deg` } as React.CSSProperties}><div className="timer-ring__inner"><span className="timer-ring__caption">{session?.status === 'paused' ? '休息一下' : session ? '保持专注' : '准备开始'}</span><b>{clock(remaining)}</b><span className="timer-ring__task">{session?.taskTitle || selectedTask?.title || '自由专注'}</span></div></div><div className="focus-cat-wrap"><CatImage image={cat.image} alt={`${state.profile.catName}陪伴你专注`} className="focus-cat" /><div className="focus-cat__shadow" /></div><span className="focus-spark focus-spark--one">✧</span><span className="focus-spark focus-spark--two">✦</span></section>}
    {!difficultyStep && !isActive && <section className="focus-setup"><p>一段刚刚好的专注时间</p><div className="duration-choices">{[15, 25, 45, 60].map((value) => <button key={value} className={minutes === value ? 'is-selected' : ''} onClick={() => setMinutes(value)}>{value}<small>分</small></button>)}</div><Button className="focus-start" onClick={() => startFocus(minutes * 60, selectedTask?.title ?? '自由专注', difficulty)}><Play size={17} fill="currentColor" /> 开始专注</Button></section>}
    {isActive && <section className="focus-controls"><div className="focus-controls__caption"><span className="focus-pulse" />{session.status === 'paused' ? '计时已暂停' : '这一刻，只属于你和小目标'}</div><div className="focus-controls__buttons"><button className="focus-control focus-control--quiet" onClick={() => finishFocus(session.id, true)} aria-label="结束专注"><Square size={17} /><small>结束</small></button>{session.difficulty !== 'hard' && <button className="focus-control focus-control--main" onClick={() => session.status === 'running' ? pauseFocus(session.id) : resumeFocus(session.id)} aria-label={session.status === 'running' ? '暂停' : '继续'}>{session.status === 'running' ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}<small>{session.status === 'running' ? '暂停一下' : '继续专注'}</small></button>}<button className="focus-control focus-control--quiet" onClick={() => { finishFocus(session.id, true); setTick(Date.now()) }} aria-label="放弃本次专注"><RotateCcw size={17} /><small>放弃</small></button></div></section>}
    <footer className="focus-footer"><span>🐾</span> {state.profile.catName}正在旁边陪着你</footer>
  </main>
}
