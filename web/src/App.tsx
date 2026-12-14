import { useCallback, useEffect, useState } from 'react'
import { BatteryFull, Signal, Wifi } from 'lucide-react'
import { NavBar, Toast } from './components/UI'
import FocusPage from './pages/FocusPage'
import GrowthPage from './pages/GrowthPage'
import HomePage from './pages/HomePage'
import OnboardingPage from './pages/OnboardingPage'
import PetPage from './pages/PetPage'
import ProfilePage from './pages/ProfilePage'
import ShopPage from './pages/ShopPage'
import TasksPage from './pages/TasksPage'
import { useGame, useGameNotice } from './store/GameStore'

export default function App() {
  const { state } = useGame()
  const { notice, dismiss } = useGameNotice()
  const [page, setPage] = useState('home')
  const [shopMode, setShopMode] = useState<'shop' | 'wardrobe'>('shop')
  const [petView, setPetView] = useState('room')
  const [focusTaskTitle, setFocusTaskTitle] = useState('')
  useEffect(() => {
    const updateScale = () => {
      const scale = Math.min(window.innerWidth / 393, window.innerHeight / 852, 1)
      document.documentElement.style.setProperty('--phone-scale', String(scale))
    }
    updateScale()
    window.addEventListener('resize', updateScale)
    return () => window.removeEventListener('resize', updateScale)
  }, [])
  const onNavigate = useCallback((next: string) => {
    if (next === 'tasks') {
      setPetView('room')
      setPage('home')
      return
    }
    if (next === 'shop' || next === 'wardrobe') {
      setPetView('room')
      setShopMode(next)
      setPage('shop')
      return
    }
    if (['mood', 'hunger', 'cleaning', 'sleep'].includes(next)) {
      setPetView(next)
      setPage('pet')
      return
    }
    setPage(next)
  }, [])
  const openFocus = useCallback((taskTitle = '') => {
    setFocusTaskTitle(taskTitle)
    setPage('focus')
  }, [])
  const goToTasks = useCallback(() => {
    setPetView('room')
    setPage('home')
  }, [])

  let screen
  if (!state.profile.hasAdopted) {
    screen = <main className="device-page device-page--onboarding"><OnboardingPage /></main>
  } else if (page === 'focus') {
    screen = <main className="device-page device-page--focus"><FocusPage onBack={goToTasks} taskTitle={focusTaskTitle} /></main>
  } else {
    screen = <main className="device-page"><div className="app-layout"><div className="app-main">
      <div className="app-content" key={page}>
        {page === 'home' && <HomePage onNavigate={onNavigate} onFocus={openFocus} />}
        {page === 'tasks' && <TasksPage onBack={goToTasks} onFocus={openFocus} />}
        {page === 'pet' && <PetPage view={petView} onViewChange={setPetView} onShop={onNavigate} />}
        {page === 'growth' && <GrowthPage onBack={() => setPage('pet')} />}
        {page === 'me' && <ProfilePage onGrowth={() => setPage('growth')} />}
        {page === 'shop' && <ShopPage wardrobe={shopMode === 'wardrobe'} onModeChange={setShopMode} onBack={() => setPage('pet')} onTasks={goToTasks} />}
      </div>
      <div className="mobile-nav"><NavBar active={page === 'home' || page === 'tasks' ? 'tasks' : page} onNavigate={onNavigate} /></div>
    </div></div></main>
  }

  return <div className="device-stage"><div className="phone-canvas">
    <div className="device-status" aria-label="手机状态栏"><span>08:11</span><div><Signal size={15} strokeWidth={2.8} /><Wifi size={15} strokeWidth={2.5} /><BatteryFull size={27} strokeWidth={2.2} /></div></div>
    {screen}
    {notice && <Toast key={notice} message={notice} onClose={dismiss} />}
  </div></div>
}
