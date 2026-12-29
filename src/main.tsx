import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

if (
  import.meta.env.PROD &&
  'serviceWorker' in navigator &&
  window.location.hostname !== 'agy-artifacts.web.app' &&
  !window.location.pathname.startsWith('/ver/')
) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('./sw.js').catch(() => {
      // Service worker registration failed; app still runs normally online
    })
  })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
