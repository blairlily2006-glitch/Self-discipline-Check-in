import { useEffect, useState } from 'react'
import { ArrowLeft, Pause, Play, RotateCcw, Square } from 'lucide-react'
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
  const [taskId, setTaskId] = useState(() => state.tasks.find((task) => task.title === taskTitle && task.completedAt === null)?.id ?? '')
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
  return <main className="focus-page">
    <header className="focus-header"><button className="icon-button" aria-label="返回" onClick={onBack}><ArrowLeft size={19} /></button><span>{isActive ? '专注中' : '专注计时'}</span><span className="focus-header__right">与你的猫咪一起</span></header>
    {outcome && !isActive && outcome.id !== dismissedOutcomeId && <div className={`focus-outcome ${outcome.status === 'completed' ? 'focus-outcome--success' : ''}`}><span>{outcome.status === 'completed' ? '✨' : '🌿'}</span><div><b>{outcome.status === 'completed' ? '太棒了，专注完成！' : '这次专注结束啦'}</b><small>和{state.profile.catName}一起专注了 {Math.floor(outcome.actualSeconds / 60)} 分钟</small></div><button aria-label="关闭结果" onClick={() => setDismissedOutcomeId(outcome.id)}>✓</button></div>}
    <section className="timer-stage"><div className="timer-halo" /><div className="timer-ring" style={{ '--progress': `${progress * 360}deg` } as React.CSSProperties}><div className="timer-ring__inner"><span className="timer-ring__caption">{session?.status === 'paused' ? '休息一下' : session ? '保持专注' : '准备开始'}</span><b>{clock(remaining)}</b><span className="timer-ring__task">{session?.taskTitle || selectedTask?.title || '自由专注'}</span></div></div><div className="focus-cat-wrap"><CatImage image={cat.image} alt={`${state.profile.catName}陪伴你专注`} className="focus-cat" /><div className="focus-cat__shadow" /></div><span className="focus-spark focus-spark--one">✧</span><span className="focus-spark focus-spark--two">✦</span></section>
    {!isActive ? <section className="focus-setup"><p>一段刚刚好的专注时间</p><div className="duration-choices">{[15, 25, 45, 60].map((value) => <button key={value} className={minutes === value ? 'is-selected' : ''} onClick={() => setMinutes(value)}>{value}<small>分</small></button>)}</div><label className="focus-task-select">这次想完成<select value={taskId} onChange={(event) => setTaskId(event.target.value)}><option value="">自由专注</option>{state.tasks.filter((task) => task.completedAt === null).map((task) => <option key={task.id} value={task.id}>{task.title}</option>)}</select></label><Button className="focus-start" onClick={() => startFocus(minutes * 60, selectedTask?.title ?? '自由专注')}><Play size={17} fill="currentColor" /> 开始专注</Button></section> : <section className="focus-controls"><div className="focus-controls__caption"><span className="focus-pulse" />{session.status === 'paused' ? '计时已暂停' : '这一刻，只属于你和小目标'}</div><div className="focus-controls__buttons"><button className="focus-control focus-control--quiet" onClick={() => finishFocus(session.id, true)} aria-label="结束专注"><Square size={17} /><small>结束</small></button><button className="focus-control focus-control--main" onClick={() => session.status === 'running' ? pauseFocus(session.id) : resumeFocus(session.id)} aria-label={session.status === 'running' ? '暂停' : '继续'}>{session.status === 'running' ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}<small>{session.status === 'running' ? '暂停一下' : '继续专注'}</small></button><button className="focus-control focus-control--quiet" onClick={() => { finishFocus(session.id, true); setTick(Date.now()) }} aria-label="放弃本次专注"><RotateCcw size={17} /><small>放弃</small></button></div></section>}
    <footer className="focus-footer"><span>🐾</span> {state.profile.catName}正在旁边陪着你</footer>
  </main>
}
