import { useState, type FormEvent } from 'react'
import { ArrowLeft, Check, Circle, Play, Plus } from 'lucide-react'
import type { AppTask } from '../domain/types'
import { useGame } from '../store/GameStore'
import { Button, EmptyState, Modal } from '../components/UI'

const categories = ['学习', '工作', '生活', '运动', '其他']
const levels = ['轻松', '适中', '专注']

function TaskEditor({ task, onClose }: { task: AppTask | null; onClose: () => void }) {
  const { saveTask, deleteTask } = useGame()
  const [title, setTitle] = useState(task?.title ?? '')
  const [category, setCategory] = useState(task?.category ?? '学习')
  const [focusLevel, setFocusLevel] = useState(task?.focusLevel ?? '适中')
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!title.trim()) return
    saveTask(task ? { ...task, title, category, focusLevel } : { id: crypto.randomUUID(), title, category, focusLevel, createdAt: Date.now(), completedAt: null })
    onClose()
  }
  return <Modal title={task ? '编辑任务' : '添加任务'} onClose={onClose}><form className="task-form" onSubmit={submit}>
    <label className="field-label" htmlFor="task-title">任务名称</label><input id="task-title" className="text-input" autoFocus maxLength={50} placeholder="例如：阅读一小时" value={title} onChange={(event) => setTitle(event.target.value)} required />
    <div className="field-label">任务分类</div><div className="choice-row">{categories.map((entry) => <button key={entry} type="button" className={`choice-chip ${entry === category ? 'is-selected' : ''}`} onClick={() => setCategory(entry)}>{entry}</button>)}</div>
    <div className="field-label">专注难度</div><div className="choice-row">{levels.map((entry) => <button key={entry} type="button" className={`choice-chip ${entry === focusLevel ? 'is-selected' : ''}`} onClick={() => setFocusLevel(entry)}>{entry}</button>)}</div>
    <div className="form-actions">{task && <Button variant="danger" onClick={() => { deleteTask(task.id); onClose() }}>删除任务</Button>}<Button variant="secondary" onClick={onClose}>取消</Button><Button type="submit">保存任务</Button></div>
  </form></Modal>
}

export default function TasksPage({ onBack, onFocus }: { onBack: () => void; onFocus: (taskTitle?: string) => void }) {
  const { state, completeTask, notify } = useGame()
  const [editing, setEditing] = useState<AppTask | null | undefined>(undefined)
  const [filter, setFilter] = useState<'今日' | '待完成' | '已完成'>('今日')
  const tasks = state.tasks.filter((task) => filter === '今日' || (filter === '已完成' ? task.completedAt !== null : task.completedAt === null))
  return <div className="tasks-reference">
    <header className="tasks-reference__header"><button aria-label="返回首页" onClick={onBack}><ArrowLeft size={22} /></button><h1>成长任务</h1></header>
    <div className="tasks-reference__tabs" role="tablist">{(['今日', '待完成', '已完成'] as const).map((tab) => <button key={tab} role="tab" aria-selected={filter === tab} className={filter === tab ? 'is-active' : ''} onClick={() => setFilter(tab)}>{tab}</button>)}</div>
    <section className="tasks-reference__list">
      {tasks.length ? tasks.map((task) => <article className={`reference-task ${task.completedAt !== null ? 'is-complete' : ''}`} key={task.id}>
        <button className="reference-task__check" aria-label={task.completedAt !== null ? `${task.title}已完成` : `完成${task.title}`} onClick={() => task.completedAt === null ? completeTask(task.id) : notify('这件任务已经完成啦。')}>{task.completedAt !== null ? <Check size={16} /> : <Circle size={22} fill="currentColor" />}</button>
        <button className="reference-task__title" onClick={() => task.completedAt === null ? onFocus(task.title) : setEditing(task)}>{task.title}</button>
        {task.completedAt === null ? <button className="reference-task__play" aria-label={`开始专注：${task.title}`} onClick={() => onFocus(task.title)}><Play size={17} fill="currentColor" /></button> : <span className="reference-task__play reference-task__play--done"><Check size={17} /></span>}
        <button className="reference-task__marker" aria-label={`管理任务：${task.title}`} onClick={() => setEditing(task)} />
      </article>) : <EmptyState title={filter === '已完成' ? '还没有完成的任务' : '今天还没有任务'} detail="添加一件今天想完成的小事吧。" />}
    </section>
    <footer className="tasks-reference__footer"><img src={`${import.meta.env.BASE_URL}assets/CatGinger.png`} alt="" /><span>想添新任务吗？</span><Button onClick={() => setEditing(null)}><Plus size={18} /> 添加任务</Button></footer>
    {editing !== undefined && <TaskEditor task={editing} onClose={() => setEditing(undefined)} />}
  </div>
}
