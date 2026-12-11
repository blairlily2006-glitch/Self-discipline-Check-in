import { useEffect } from 'react'
import { CheckSquare, Coins, PawPrint, Sparkles, TrendingUp, UserRound, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export function Brand({ compact = false }: { compact?: boolean }) {
  return <div className={`brand ${compact ? 'brand--compact' : ''}`}><span className="brand__mark">🐱</span><span><strong>MaoMemento</strong>{!compact && <small>和猫咪一起慢慢成长</small>}</span></div>
}

export function Balance({ coins, diamonds }: { coins: number; diamonds?: number }) {
  return <span className="balance"><Coins size={16} fill="currentColor" /><b>{coins}</b>{diamonds !== undefined && <><span className="balance__divider">·</span><span className="balance__diamond">💎</span><b>{diamonds}</b></>}</span>
}

export function Button({ children, onClick, variant = 'primary', disabled = false, className = '', type = 'button' }: {
  children: React.ReactNode; onClick?: () => void; variant?: 'primary' | 'secondary' | 'quiet' | 'danger'; disabled?: boolean; className?: string; type?: 'button' | 'submit'
}) {
  return <button type={type} className={`button button--${variant} ${className}`} onClick={onClick} disabled={disabled}>{children}</button>
}

export function CatImage({ image, alt, className = '' }: { image: string; alt: string; className?: string }) {
  return <img className={`cat-image ${className}`} src={image} alt={alt} />
}

export function PageHeading({ eyebrow, title, subtitle, right }: { eyebrow?: string; title: string; subtitle?: string; right?: React.ReactNode }) {
  return <header className="page-heading"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{right}</header>
}

export function SectionTitle({ title, trailing }: { title: string; trailing?: React.ReactNode }) {
  return <div className="section-title"><h2>{title}</h2>{trailing}</div>
}

export function NavBar({ active, onNavigate }: { active: string; onNavigate: (page: string) => void }) {
  const tabs: { id: string; label: string; icon: LucideIcon }[] = [
    { id: 'tasks', label: '任务', icon: CheckSquare },
    { id: 'pet', label: '宠物', icon: PawPrint },
    { id: 'growth', label: '成长', icon: TrendingUp },
    { id: 'me', label: '我的', icon: UserRound },
  ]
  return <nav className="bottom-nav" aria-label="主导航">{tabs.map(({ id, label, icon: Icon }) => <button key={id} className={`bottom-nav__item ${active === id ? 'is-active' : ''}`} aria-current={active === id ? 'page' : undefined} onClick={() => onNavigate(id)}><Icon size={20} strokeWidth={active === id ? 2.4 : 1.8} /><span>{label}</span></button>)}</nav>
}

export function Modal({ title, children, onClose, width = 'normal' }: { title: string; children: React.ReactNode; onClose: () => void; width?: 'normal' | 'wide' }) {
  useEffect(() => {
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [onClose])
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className={`modal ${width === 'wide' ? 'modal--wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}><header className="modal__header"><h2>{title}</h2><button className="icon-button" aria-label="关闭" onClick={onClose}><X size={18} /></button></header>{children}</section></div>
}

export function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onClose, 3200)
    return () => window.clearTimeout(timer)
  }, [message, onClose])
  return <div className="toast" role="status"><Sparkles size={17} /><span>{message}</span><button aria-label="关闭提示" onClick={onClose}><X size={15} /></button></div>
}

export function EmptyState({ title, detail }: { title: string; detail: string }) {
  return <div className="empty-state"><span>🌱</span><b>{title}</b><p>{detail}</p></div>
}

export function InventoryIcon({ emoji, count }: { emoji: string; count: number }) {
  return <span className="inventory-icon"><span>{emoji}</span>{count > 0 && <i>{count}</i>}</span>
}
