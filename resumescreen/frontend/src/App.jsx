// App.jsx — ResumeScreen Root
// Author: Om Naik <omnaik6969@gmail.com>

import { useState } from 'react'
import Header from './components/Header.jsx'
import JobsPage from './pages/JobsPage.jsx'
import JobDetailPage from './pages/JobDetailPage.jsx'
import './styles/app.css'

export default function App() {
  // route: { page: 'jobs' } | { page: 'job', jobId }
  const [route, setRoute] = useState({ page: 'jobs' })

  function navigate(page, params = {}) {
    setRoute({ page, ...params })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="app">
      <Header route={route} navigate={navigate} />
      <main className="app-main">
        {route.page === 'jobs' && (
          <JobsPage navigate={navigate} />
        )}
        {route.page === 'job' && (
          <JobDetailPage jobId={route.jobId} navigate={navigate} />
        )}
      </main>
      <footer className="app-footer">
        <div className="footer-inner">
          <span className="footer-logo serif">ResumeScreen</span>
          <span className="footer-sep">·</span>
          <span>Built by <strong>Om Naik</strong></span>
          <span className="footer-sep">·</span>
          <a href="mailto:omnaik6969@gmail.com">omnaik6969@gmail.com</a>
          <span className="footer-sep">·</span>
          <a href="https://github.com/omnaik6969" target="_blank" rel="noreferrer">GitHub ↗</a>
          <span className="footer-stack">Spring Boot · React 18 · OpenAI GPT-3.5</span>
        </div>
      </footer>
    </div>
  )
}
