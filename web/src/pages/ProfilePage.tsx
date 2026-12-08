import { useState, type FormEvent } from 'react'
import { ArrowRight, Clock3, Coins, Edit3, Heart, Target, Trophy } from 'lucide-react'
import { cats } from '../domain/catalog'
import { useGame } from '../store/GameStore'
import { Balance, Button, CatImage, Modal, PageHeading, SectionTitle } from '../components/UI'

function ProfileEditor({ onClose }: { onClose: () => void }) {
  const { state, updateProfile } = useGame()
  const [nickname, setNickname] = useState(state.profile.nickname)
  const [catName, setCatName] = useState(state.profile.catName)
  const submit = (event: FormEvent) => { event.preventDefault(); updateProfile(nickname, catName); onClose() }
  return <Modal title="修改资料" onClose={onClose}><form className="task-form" onSubmit={submit}><label className="field-label" htmlFor="nickname">我的昵称</label><input id="nickname" className="text-input" value={nickname} onChange={(event) => setNickname(event.target.value)} maxLength={20} required /><label className="field-label" htmlFor="cat-name">猫咪名字</label><input id="cat-name" className="text-input" value={catName} onChange={(event) => setCatName(event.target.value)} maxLength={20} required /><div className="form-actions"><Button variant="secondary" onClick={onClose}>取消</Button><Button type="submit">保存</Button></div></form></Modal>
}

function formatDuration(seconds: number) {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor(seconds % 3600 / 60)
  return hours ? `${hours} 小时 ${minutes} 分钟` : `${minutes} 分钟`
}

export default function ProfilePage({ onGrowth }: { onGrowth: () => void }) {
  const { state } = useGame()
  const [editing, setEditing] = useState(false)
  const cat = cats.find((entry) => entry.id === state.profile.catType) ?? cats[0]
  const completed = state.tasks.filter((task) => task.completedAt !== null)
  return <div className="page profile-page">
    <img className="reference-screen__image" src={`${import.meta.env.BASE_URL}assets/reference/ref-profile.png`} alt="" aria-hidden="true" />
    <div className="reference-screen__hotspots">
      <button className="reference-hotspot reference-hotspot--back" aria-label="打开成长旅程" onClick={onGrowth} />
      <button className="reference-hotspot reference-hotspot--profile-edit" aria-label="修改个人资料" onClick={() => setEditing(true)} />
    </div>
    <PageHeading eyebrow="YOUR LITTLE JOURNEY" title="我的小天地" subtitle="看看我们一起走过的每一步。" right={<Balance coins={state.profile.coins} />} />
    <section className="profile-card"><div className="profile-card__avatar"><CatImage image={cat.image} alt={state.profile.catName} /></div><div className="profile-card__info"><span>猫咪陪伴者</span><h2>{state.profile.nickname}<button aria-label="修改资料" onClick={() => setEditing(true)}><Edit3 size={15} /></button></h2><p>和 <b>{state.profile.catName}</b> 一起的第 {Math.max(1, Math.ceil((Date.now() - Math.min(...state.tasks.map((task) => task.createdAt), Date.now())) / 86400000))} 天</p></div><span className="profile-card__paw">🐾</span></section>
    <div className="profile-stats"><div><span className="profile-stat-icon profile-stat-icon--gold"><Trophy size={17} /></span><b>{state.profile.completedTasks}</b><small>完成任务</small></div><div><span className="profile-stat-icon profile-stat-icon--orange"><Target size={17} /></span><b>{formatDuration(state.profile.totalFocusSeconds)}</b><small>累计专注</small></div><div><span className="profile-stat-icon profile-stat-icon--green"><Heart size={17} /></span><b>{state.profile.growth}</b><small>陪伴成长</small></div></div>
    <section className="profile-section"><SectionTitle title="最近完成" trailing={<button className="text-link" onClick={onGrowth}>成长旅程 <ArrowRight size={14} /></button>} />{completed.length ? <div className="history-list">{completed.slice(0, 4).map((task) => <div className="history-row" key={task.id}><span className="history-row__icon">✓</span><div><b>{task.title}</b><small>{task.category} · {new Date(task.completedAt!).toLocaleDateString('zh-CN')}</small></div><span>+8 🪙</span></div>)}</div> : <div className="subtle-empty">完成的小目标会记录在这里。</div>}</section>
    <section className="profile-section"><SectionTitle title="专注记录" trailing={<span className="count-label">{state.sessions.length} 次</span>} />{state.sessions.length ? <div className="history-list">{state.sessions.slice(0, 4).map((session) => <div className="history-row" key={session.id}><span className="history-row__icon history-row__icon--orange"><Clock3 size={16} /></span><div><b>{session.taskTitle}</b><small>{new Date(session.startedAt).toLocaleDateString('zh-CN')} · {session.status === 'completed' ? '顺利完成' : session.status === 'interrupted' ? '提前结束' : '进行中'}</small></div><span>{formatDuration(session.actualSeconds)}</span></div>)}</div> : <div className="subtle-empty">完成第一次专注后，记录就会出现在这里。</div>}</section>
    <section className="wallet-history"><SectionTitle title="钱包明细" trailing={<span>{state.ledger.length} 笔</span>} />{state.ledger.length ? state.ledger.slice(0, 5).map((entry) => <div className="ledger-row" key={entry.transactionKey}><span><Coins size={15} /></span><div><b>{entry.reason}</b><small>{new Date(entry.createdAt).toLocaleString('zh-CN')}</small></div><strong className={entry.amount > 0 ? 'is-positive' : ''}>{entry.amount > 0 ? '+' : ''}{entry.amount}</strong></div>) : <div className="subtle-empty">每一笔获得与使用的金币都会记录在这里。</div>}</section>
    {editing && <ProfileEditor onClose={() => setEditing(false)} />}
  </div>
}
