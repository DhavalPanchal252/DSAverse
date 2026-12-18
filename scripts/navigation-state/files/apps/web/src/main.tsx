import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import './workspace.css'
import './premium.css'

// Apply the saved theme before React paints the workspace.
try { document.documentElement.dataset.theme = localStorage.getItem('dsa-theme') === 'light' ? 'light' : 'dark' } catch { document.documentElement.dataset.theme = 'dark' }

// The SPA owns scroll restoration to avoid competing with the browser on Back/Forward.
if ('scrollRestoration' in history) history.scrollRestoration='manual'

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
