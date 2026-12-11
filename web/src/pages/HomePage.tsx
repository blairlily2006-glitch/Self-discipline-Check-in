import { useState, type FormEvent } from 'react'
import { ArrowRight, Check, Circle, Moon, Play, Plus, Sun } from 'lucide-react'
import { cats, items } from '../domain/catalog'
import { useGame } from '../store/GameStore'
import type { AppTask } from '../domain/types'
import { Balance, Button, CatImage, EmptyState, Modal } from '../components/UI'

const taskCategories = ['学习', '工作', '生活', '运动', '其他']
const focusLevels = ['轻松', '适中', '专注']

export default function HomePage({ onNavigate, onFocus }: { onNavigate: (page: string) => void; onFocus: (taskTitle?: string) => void }) {
  const { state, completeTask, toggleNight, saveTask, notify } = useGame()
  const [adding, setAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('学习')
  const [focusLevel, setFocusLevel] = useState('适中')
  const { profile, tasks } = state
  const cat = cats.find((entry) => entry.id === profile.catType) ?? cats[0]
  const todayTasks = tasks.slice(0, 3)
  const completedToday = todayTasks.filter((task) => task.completedAt !== null).length
  return <div className="page home-page">
    <section className={`home-scene ${profile.isNight ? 'home-scene--night' : ''}`}>
      <img className="home-scene__backdrop" src={`${import.meta.env.BASE_URL}assets/reference/ref-home.png`} alt="猫咪在温暖的小屋里向你打招呼" />
      <div className="home-scene__wash" />
      <header className="home-greeting">
        <div className="home-greeting__copy"><span>和猫咪一起慢慢成长</span><h1>Hi，{profile.nickname}！</h1><p>今天也要加油呀 <span>☺</span></p></div>
        <div className="home-greeting__wallet"><Balance coins={profile.coins} /><button className="room-toggle" onClick={toggleNight} aria-label={profile.isNight ? '切换白天' : '切换夜晚'}>{profile.isNight ? <Sun size={16} /> : <Moon size={16} />}</button></div>
      </header>
      <button className="home-cat" onClick={() => onNavigate('pet')} aria-label={`去看看${profile.catName}`}>
        <CatImage image={cat.image} alt={profile.catName} />
        {Object.values(profile.equippedItems).map((itemId) => <span key={itemId}>{items.find((item) => item.id === itemId)?.emoji}</span>)}
      </button>
      <div className="home-status" aria-label="猫咪状态">
        {[['心情', 'mood'], ['饥饿', 'hunger'], ['清洁', 'cleaning']].map(([label, view]) => <button key={label} aria-label={`查看${label}状态`} onClick={() => onNavigate(view)} />)}
      </div>
      <button className="home-night-toggle" onClick={toggleNight} aria-label={profile.isNight ? '切换白天' : '切换夜晚'}>{profile.isNight ? <Sun size={16} /> : <Moon size={16} />}</button>
      <section className="today-panel">
        <div className="today-panel__heading"><h2>今日任务 <small>{completedToday}/{todayTasks.length}</small></h2><button className="text-link" onClick={() => onNavigate('tasks')}>查看更多 <ArrowRight size={14} /></button></div>
        {todayTasks.length ? <div className="today-list">{todayTasks.map((task) => <div className={`today-task ${task.completedAt !== null ? 'today-task--done' : ''}`} key={task.id}>
          <button className="today-task__check" aria-label={task.completedAt !== null ? `${task.title}已完成` : `完成${task.title}`} onClick={() => task.completedAt === null ? completeTask(task.id) : notify('这件任务已经完成啦。')}>{task.completedAt !== null ? <Check size={14} /> : <Circle size={21} />}</button>
          <button className="today-task__title" onClick={() => task.completedAt === null ? onFocus(task.title) : notify('这件任务已经完成啦，可以去成长页查看记录。')}>{task.title}</button>
          {task.completedAt === null ? <button className="today-task__play" onClick={() => onFocus(task.title)} aria-label={`开始专注：${task.title}`}><Play size={15} fill="currentColor" /></button> : <span className="today-task__play today-task__play--done" aria-label="任务已完成"><Check size={15} /></span>}
        </div>)}</div> : <EmptyState title="今天还没有小目标" detail="添加一件小事，开始积累成长吧。" />}
        <Button className="today-add" onClick={() => { setTitle(''); setAdding(true) }}><Plus size={17} /> 添加任务</Button>
      </section>
    </section>
    {adding && <Modal title="添加任务" onClose={() => setAdding(false)}><form className="task-form" onSubmit={(event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      const task: AppTask = { id: crypto.randomUUID(), title: title.trim(), category, focusLevel, createdAt: Date.now(), completedAt: null }
      if (!task.title) return
      saveTask(task)
      setAdding(false)
    }}>
      <label className="field-label" htmlFor="home-task-title">任务名称</label>
      <input id="home-task-title" className="text-input" autoFocus maxLength={50} placeholder="例如：阅读一小时" value={title} onChange={(event) => setTitle(event.target.value)} required />
      <div className="field-label">任务分类</div><div className="choice-row">{taskCategories.map((entry) => <button key={entry} type="button" className={`choice-chip ${entry === category ? 'is-selected' : ''}`} onClick={() => setCategory(entry)}>{entry}</button>)}</div>
      <div className="field-label">专注难度</div><div className="choice-row">{focusLevels.map((entry) => <button key={entry} type="button" className={`choice-chip ${entry === focusLevel ? 'is-selected' : ''}`} onClick={() => setFocusLevel(entry)}>{entry}</button>)}</div>
      <div className="form-actions"><Button variant="secondary" onClick={() => setAdding(false)}>取消</Button><Button type="submit">保存任务</Button></div>
    </form></Modal>}
  </div>
}
