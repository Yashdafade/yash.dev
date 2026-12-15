import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import './index.css'
import Portfolio from './portfolio/Portfolio.jsx'
import { ResumeView } from './portfolio/RecruiterTools.jsx'

const Editor = lazy(() => import('./App.jsx'))
const view = new URLSearchParams(window.location.search).get('view')
document.body.classList.toggle('editor-view', view === 'editor')
if (view === 'resume') document.title = 'Yash Dafade — Résumé'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {view === 'editor' ? <Suspense fallback={null}><Editor /></Suspense>
      : view === 'resume' ? <ResumeView /> : <Portfolio />}
    <Analytics />
  </StrictMode>,
)
