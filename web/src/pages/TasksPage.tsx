import { useState, type FormEvent } from 'react'
import { Check, Circle, Clock3, Pencil, Plus, Trash2 } from 'lucide-react'
import type { AppTask } from '../domain/types'
import { useGame } from '../store/GameStore'
import { Button, EmptyState, Modal, PageHeading, SectionTitle } from '../components/UI'

const categories = ['学习', '工作', '生活', '运动', '其他']
const levels = ['轻松', '适中', '专注']

function TaskEditor({ task, onClose }: { task: AppTask | null; onClose: () => void }) {
  const { saveTask } = useGame()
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
    <div className="form-actions"><Button variant="secondary" onClick={onClose}>取消</Button><Button type="submit">保存任务</Button></div>
  </form></Modal>
}

export default function TasksPage() {
  const { state, completeTask, deleteTask } = useGame()
  const [editing, setEditing] = useState<AppTask | null | undefined>(undefined)
  const active = state.tasks.filter((task) => task.completedAt === null)
  const done = state.tasks.filter((task) => task.completedAt !== null)
  return <div className="page">
    <PageHeading eyebrow="LITTLE BY LITTLE" title="任务清单" subtitle="每完成一件小事，都是一次进步。" right={<Button onClick={() => setEditing(null)}><Plus size={17} /> 添加任务</Button>} />
    <div className="task-progress"><div><span>今日完成</span><b>{done.length} <small>/ {state.tasks.length}</small></b></div><div className="task-progress__bar"><i style={{ width: `${state.tasks.length ? done.length / state.tasks.length * 100 : 0}%` }} /></div><span className="task-progress__coin">完成任务可获得 <b>8 金币</b></span></div>
    <section className="task-section"><SectionTitle title="待完成" trailing={<span className="count-label">{active.length} 项</span>} />
      {active.length ? <div className="task-list">{active.map((task, index) => <article className="task-row task-row--full" key={task.id} style={{ animationDelay: `${index * 50}ms` }}><button className="task-check" aria-label={`完成${task.title}`} onClick={() => completeTask(task.id)}><Circle size={21} /></button><div className="task-row__main"><b>{task.title}</b><span>{task.category}<i className={`level-dot level-dot--${task.focusLevel}`} />{task.focusLevel}</span></div><span className="task-reward">+8 <i>●</i></span><button className="row-icon" aria-label="编辑任务" onClick={() => setEditing(task)}><Pencil size={15} /></button><button className="row-icon row-icon--delete" aria-label="删除任务" onClick={() => deleteTask(task.id)}><Trash2 size={15} /></button></article>)}</div> : <EmptyState title="清单还空空的" detail="加一件今天想完成的小事吧。" />}
    </section>
    <section className="task-section task-section--done"><SectionTitle title="已经完成" trailing={<span className="count-label">{done.length} 项</span>} />
      {done.length ? <div className="task-list">{done.map((task) => <article className="task-row task-row--full task-row--completed" key={task.id}><span className="task-check task-check--done"><Check size={15} /></span><div className="task-row__main"><b>{task.title}</b><span><Clock3 size={12} /> {new Date(task.completedAt!).toLocaleDateString('zh-CN')} · {task.category}</span></div><span className="completed-stamp">已完成</span></article>)}</div> : <div className="subtle-empty">完成任务后，它们会留在这里。</div>}
    </section>
    {editing !== undefined && <TaskEditor task={editing} onClose={() => setEditing(undefined)} />}
  </div>
}
