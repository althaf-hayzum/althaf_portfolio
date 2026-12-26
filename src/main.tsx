import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { AutumnOverlay } from './components/AutumnOverlay'
import { LeafWhirlwindTransition } from './components/LeafWhirlwindTransition'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <LeafWhirlwindTransition />
    <AutumnOverlay />
  </StrictMode>,
)
