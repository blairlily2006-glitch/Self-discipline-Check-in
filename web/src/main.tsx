import React from 'react'
import ReactDOM from 'react-dom/client'
import { GameProvider } from './store/GameStore'
import App from './App'
import './styles/tokens.css'
import './styles/app.css'
import './styles/phone.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><GameProvider><App /></GameProvider></React.StrictMode>,
)
