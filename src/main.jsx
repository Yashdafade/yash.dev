import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import './index.css'
import Portfolio from './portfolio/Portfolio.jsx'
import { ResumeView } from './portfolio/RecruiterTools.jsx'

const Editor = lazy(() => import('./App.jsx'))
const view = new URLSearchParams(window.location.search).get('view')
const legacyCaseAnchor = /^(#gridsignal|#grid-replay|#lineage-(ingest|validate|model|serve))$/
const showGridSignal = view === 'gridsignal' ||
  (!view && legacyCaseAnchor.test(window.location.hash))
if (!view && !showGridSignal) {
  window.addEventListener('hashchange', () => {
    if (!legacyCaseAnchor.test(window.location.hash)) return
    const caseUrl = new URL(window.location.href)
    caseUrl.searchParams.set('view', 'gridsignal')
    window.location.replace(caseUrl)
  })
}
document.body.classList.toggle('editor-view', view === 'editor')
if (view === 'resume') document.title = 'Yash Dafade — Résumé'
if (showGridSignal) document.title = 'GridSignal — Case Study by Yash Dafade'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {view === 'editor' ? <Suspense fallback={null}><Editor /></Suspense>
      : view === 'resume' ? <ResumeView /> : <Portfolio caseStudy={showGridSignal} />}
    <Analytics />
  </StrictMode>,
)
