// JobDetailPage.jsx — Candidates + Submit Resume
// Author: Om Naik <omnaik6969@gmail.com>

import { useState, useEffect, useCallback } from 'react'
import { api } from '../utils/api.js'
import { getScoreLabel, getScoreColor, getRankMedal, formatDate } from '../utils/score.js'
import ScoreRing from '../components/ScoreRing.jsx'
import CandidateCard from '../components/CandidateCard.jsx'
import './JobDetailPage.css'

export default function JobDetailPage({ jobId, navigate }) {
  const [job, setJob] = useState(null)
  const [ranked, setRanked] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showSubmit, setShowSubmit] = useState(false)
  const [form, setForm] = useState({ candidateName: '', candidateEmail: '', resumeText: '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const [rescoring, setRescoring] = useState(null)

  const load = useCallback(async () => {
    try {
      setLoading(true)
      const [jobData, rankedData] = await Promise.all([
        api.getJob(jobId),
        api.getCandidates(jobId),
      ])
      setJob(jobData)
      setRanked(rankedData)
    } catch (e) {
      setError('Failed to load: ' + e.message)
    } finally {
      setLoading(false)
    }
  }, [jobId])

  useEffect(() => { load() }, [load])

  async function handleSubmitResume(e) {
    e.preventDefault()
    if (!form.candidateName.trim() || !form.resumeText.trim()) {
      setError('Name and resume text are required')
      return
    }
    try {
      setSubmitting(true)
      setError('')
      const result = await api.submitResume(jobId, form)
      setForm({ candidateName: '', candidateEmail: '', resumeText: '' })
      setShowSubmit(false)
      await load()
      setSelected(result.id) // auto-open the new candidate
    } catch (e) {
      setError('Submission failed: ' + e.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleRescore(resumeId) {
    try {
      setRescoring(resumeId)
      await api.rescoreResume(resumeId)
      await load()
    } catch (e) {
      setError('Rescore failed: ' + e.message)
    } finally {
      setRescoring(null)
    }
  }

  async function handleDeleteResume(resumeId) {
    try {
      await api.deleteResume(resumeId)
      setSelected(null)
      await load()
    } catch (e) {
      setError('Delete failed: ' + e.message)
    }
  }

  if (loading) return (
    <div className="detail-loading">
      <div className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
      <span>Loading job…</span>
    </div>
  )

  if (!job) return <div className="page-error">Job not found.</div>

  const candidates = ranked?.candidates || []
  const avgScore = candidates.length > 0
    ? Math.round(candidates.filter(c => c.score != null).reduce((s, c) => s + c.score, 0) / candidates.filter(c => c.score != null).length)
    : null

  return (
    <div className="detail-page">
      {/* ── Job Header ──────────────────────────── */}
      <section className="detail-hero fade-up">
        <button className="back-btn" onClick={() => navigate('jobs')}>← All Jobs</button>
        <div className="detail-hero-inner">
          <div className="detail-hero-left">
            <div className="detail-meta">
              <span className="badge badge-muted mono">Job #{job.id}</span>
              <span className="detail-date">{formatDate(job.createdAt)}</span>
            </div>
            <h1 className="detail-title serif">{job.title}</h1>
            <p className="detail-desc">{job.description}</p>
            {job.requiredSkills && (
              <div className="detail-skills">
                <span className="skills-label">Required:</span>
                {job.requiredSkills.split(',').map(s => (
                  <span key={s} className="skill-chip">{s.trim()}</span>
                ))}
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="detail-stats">
            <div className="dstat-card card">
              <span className="dstat-val mono">{candidates.length}</span>
              <span className="dstat-lbl">Candidates</span>
            </div>
            <div className="dstat-card card">
              <span className="dstat-val mono" style={{ color: getScoreColor(avgScore) }}>
                {avgScore ?? '—'}
              </span>
              <span className="dstat-lbl">Avg Score</span>
            </div>
            {candidates.length > 0 && candidates[0].score != null && (
              <div className="dstat-card card">
                <span className="dstat-val mono" style={{ color: getScoreColor(candidates[0].score) }}>
                  {candidates[0].score}
                </span>
                <span className="dstat-lbl">Top Score</span>
              </div>
            )}
          </div>
        </div>
      </section>

      <hr className="divider" />

      {/* ── Toolbar ─────────────────────────────── */}
      <div className="detail-toolbar fade-up" style={{ animationDelay: '0.05s' }}>
        <h2 className="serif" style={{ fontSize: 20, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
          Ranked Candidates
          {candidates.length > 0 && (
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 14, color: 'var(--text-muted)', marginLeft: 10 }}>
              {candidates.length}
            </span>
          )}
        </h2>
        <button className="btn-submit-resume" onClick={() => { setShowSubmit(s => !s); setError('') }}>
          {showSubmit ? '✕ Cancel' : '+ Submit Resume'}
        </button>
      </div>

      {/* ── Submit Form ──────────────────────────── */}
      {showSubmit && (
        <div className="submit-form card fade-up">
          <div className="form-header">
            <h3 className="serif" style={{ fontSize: 18, color: 'var(--text-primary)', marginBottom: 4 }}>
              Submit Candidate Resume
            </h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              AI will score this resume against the job — takes ~5 seconds
            </p>
          </div>

          {error && <div className="form-error">⚠ {error}</div>}

          <form onSubmit={handleSubmitResume} className="submit-grid">
            <div className="field">
              <label className="field-label">Candidate Name *</label>
              <input
                className="field-input"
                placeholder="e.g. Om Naik"
                value={form.candidateName}
                onChange={e => setForm(p => ({ ...p, candidateName: e.target.value }))}
              />
            </div>
            <div className="field">
              <label className="field-label">Email (optional)</label>
              <input
                className="field-input"
                type="email"
                placeholder="e.g. omnaik6969@gmail.com"
                value={form.candidateEmail}
                onChange={e => setForm(p => ({ ...p, candidateEmail: e.target.value }))}
              />
            </div>
            <div className="field field-full">
              <label className="field-label">Resume Text *</label>
              <textarea
                className="field-input field-textarea"
                placeholder="Paste the full resume text here — work experience, skills, education, projects..."
                value={form.resumeText}
                onChange={e => setForm(p => ({ ...p, resumeText: e.target.value }))}
                rows={7}
              />
              <span className="field-hint">
                More detail = better AI scoring. Include skills, years of experience, technologies used.
              </span>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn-ai-submit" disabled={submitting}>
                {submitting
                  ? <><span className="spinner" /> AI Scoring…</>
                  : '🤖 Submit & Score with AI'}
              </button>
            </div>
          </form>
        </div>
      )}

      {error && !showSubmit && <div className="page-error">{error}</div>}

      {/* ── Candidates List ──────────────────────── */}
      {candidates.length === 0 ? (
        <div className="no-candidates fade-up">
          <span style={{ fontSize: 40 }}>👤</span>
          <h3 className="serif">No candidates yet</h3>
          <p>Submit the first resume to start AI screening</p>
          <button className="btn-submit-resume" onClick={() => setShowSubmit(true)}>
            + Submit First Resume
          </button>
        </div>
      ) : (
        <div className="candidates-layout">
          {/* Ranked list */}
          <div className="candidates-list">
            {candidates.map((c, i) => (
              <CandidateCard
                key={c.id}
                candidate={c}
                rank={i}
                isSelected={selected === c.id}
                isRescoring={rescoring === c.id}
                onClick={() => setSelected(selected === c.id ? null : c.id)}
                onRescore={handleRescore}
                onDelete={handleDeleteResume}
              />
            ))}
          </div>

          {/* Score Distribution */}
          {candidates.length >= 2 && (
            <div className="score-distribution card fade-in">
              <h3 className="serif dist-title">Score Distribution</h3>
              <div className="dist-bars">
                {candidates.map((c, i) => {
                  const score = c.score ?? 0
                  const color = getScoreColor(c.score)
                  return (
                    <div
                      key={c.id}
                      className={`dist-bar-row ${selected === c.id ? 'dist-selected' : ''}`}
                      onClick={() => setSelected(selected === c.id ? null : c.id)}
                    >
                      <span className="dist-rank">{getRankMedal(i)}</span>
                      <span className="dist-name">{c.candidateName}</span>
                      <div className="dist-bar-track">
                        <div
                          className="dist-bar-fill"
                          style={{
                            width: `${score}%`,
                            background: `linear-gradient(90deg, ${color}55, ${color})`,
                            animation: `barFill 0.8s ${i * 0.1}s cubic-bezier(0.4,0,0.2,1) both`
                          }}
                        />
                      </div>
                      <span className="dist-score mono" style={{ color }}>{score}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
