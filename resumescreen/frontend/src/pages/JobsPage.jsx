// JobsPage.jsx — List & Create Jobs
// Author: Om Naik <omnaik6969@gmail.com>

import { useState, useEffect, useCallback } from 'react'
import { api } from '../utils/api.js'
import { formatDate } from '../utils/score.js'
import './JobsPage.css'

export default function JobsPage({ navigate }) {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ title: '', description: '', requiredSkills: '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [deleteId, setDeleteId] = useState(null)

  const loadJobs = useCallback(async () => {
    try {
      setLoading(true)
      const data = await api.getJobs()
      setJobs(data)
    } catch (e) {
      setError('Failed to load jobs: ' + e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadJobs() }, [loadJobs])

  async function handleCreateJob(e) {
    e.preventDefault()
    if (!formData.title.trim() || !formData.description.trim()) {
      setError('Title and description are required')
      return
    }
    try {
      setSubmitting(true)
      setError('')
      await api.createJob(formData)
      setFormData({ title: '', description: '', requiredSkills: '' })
      setShowForm(false)
      await loadJobs()
    } catch (e) {
      setError('Failed to create job: ' + e.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(jobId) {
    try {
      await api.deleteJob(jobId)
      setJobs(prev => prev.filter(j => j.id !== jobId))
      setDeleteId(null)
    } catch (e) {
      setError('Failed to delete: ' + e.message)
    }
  }

  return (
    <div className="jobs-page">
      {/* ── Hero ─────────────────────────────────── */}
      <section className="jobs-hero fade-up">
        <div className="hero-eyebrow">
          <span className="badge badge-gold">✦ AI-Powered Screening</span>
        </div>
        <h1 className="jobs-hero-title">
          Find the best candidates,<br />
          <em>automatically.</em>
        </h1>
        <p className="jobs-hero-desc">
          Post a job, submit resumes, and let GPT-3.5 score & rank every applicant — 
          with detailed feedback and keyword-based fallback for resilience.
        </p>
        <div className="hero-stats">
          <div className="stat"><span className="stat-val">{jobs.length}</span><span className="stat-lbl">Active Jobs</span></div>
          <div className="stat-divider" />
          <div className="stat"><span className="stat-val">{jobs.reduce((s, j) => s + (j.resumeCount || 0), 0)}</span><span className="stat-lbl">Resumes Screened</span></div>
          <div className="stat-divider" />
          <div className="stat"><span className="stat-val">GPT-3.5</span><span className="stat-lbl">AI Engine</span></div>
        </div>
      </section>

      <hr className="divider" style={{ margin: '0 0 32px' }} />

      {/* ── Toolbar ──────────────────────────────── */}
      <div className="jobs-toolbar fade-up" style={{ animationDelay: '0.05s' }}>
        <h2 className="jobs-toolbar-title serif">Job Postings</h2>
        <button className="btn-create" onClick={() => { setShowForm(s => !s); setError('') }}>
          {showForm ? '✕ Cancel' : '+ New Job'}
        </button>
      </div>

      {/* ── Create Form ───────────────────────────── */}
      {showForm && (
        <div className="create-form card fade-up">
          <div className="form-header">
            <h3 className="form-title serif">Create Job Posting</h3>
            <p className="form-sub">Fill in the details — AI will use these to score resumes</p>
          </div>

          {error && <div className="form-error">⚠ {error}</div>}

          <form onSubmit={handleCreateJob} className="form-grid">
            <div className="field">
              <label className="field-label">Job Title *</label>
              <input
                className="field-input"
                placeholder="e.g. Senior React Developer"
                value={formData.title}
                onChange={e => setFormData(p => ({ ...p, title: e.target.value }))}
              />
            </div>

            <div className="field field-full">
              <label className="field-label">Job Description *</label>
              <textarea
                className="field-input field-textarea"
                placeholder="Describe the role, responsibilities, expectations..."
                value={formData.description}
                onChange={e => setFormData(p => ({ ...p, description: e.target.value }))}
                rows={4}
              />
            </div>

            <div className="field field-full">
              <label className="field-label">Required Skills</label>
              <input
                className="field-input"
                placeholder="e.g. React, TypeScript, Node.js, REST APIs, PostgreSQL"
                value={formData.requiredSkills}
                onChange={e => setFormData(p => ({ ...p, requiredSkills: e.target.value }))}
              />
              <span className="field-hint">Comma-separated — used by both AI & keyword scorer</span>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-submit" disabled={submitting}>
                {submitting ? <><span className="spinner" /> Scoring & Saving…</> : '✦ Create Job Posting'}
              </button>
              <button type="button" className="btn-cancel" onClick={() => { setShowForm(false); setError('') }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Job Cards ─────────────────────────────── */}
      {loading ? (
        <div className="jobs-skeleton">
          {[1, 2, 3].map(i => (
            <div key={i} className="job-skeleton-card card">
              <div className="skeleton" style={{ height: 20, width: '40%', marginBottom: 12 }} />
              <div className="skeleton" style={{ height: 14, width: '90%', marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 14, width: '70%' }} />
            </div>
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="jobs-empty fade-up">
          <span className="empty-icon">📋</span>
          <h3 className="serif">No jobs posted yet</h3>
          <p>Create your first job posting to start screening candidates with AI</p>
          <button className="btn-create" onClick={() => setShowForm(true)}>+ Create First Job</button>
        </div>
      ) : (
        <div className="jobs-grid">
          {jobs.map((job, i) => (
            <div
              key={job.id}
              className="job-card card fade-up"
              style={{ animationDelay: `${i * 0.04}s` }}
            >
              <div className="job-card-top">
                <div className="job-card-meta">
                  <span className="badge badge-muted mono">#{job.id}</span>
                  <span className="job-date">{formatDate(job.createdAt)}</span>
                </div>
                {job.topScore !== null && job.topScore !== undefined && (
                  <div className="job-top-score" title="Top candidate score">
                    <span className="top-score-val">{job.topScore}</span>
                    <span className="top-score-lbl">top</span>
                  </div>
                )}
              </div>

              <h3 className="job-title serif">{job.title}</h3>
              <p className="job-desc">{job.description.slice(0, 120)}{job.description.length > 120 ? '…' : ''}</p>

              {job.requiredSkills && (
                <div className="job-skills">
                  {job.requiredSkills.split(',').slice(0, 5).map(s => (
                    <span key={s} className="skill-chip">{s.trim()}</span>
                  ))}
                  {job.requiredSkills.split(',').length > 5 && (
                    <span className="skill-chip skill-more">+{job.requiredSkills.split(',').length - 5}</span>
                  )}
                </div>
              )}

              <div className="job-card-footer">
                <div className="job-footer-stat">
                  <span className="footer-stat-val">{job.resumeCount}</span>
                  <span className="footer-stat-lbl">candidate{job.resumeCount !== 1 ? 's' : ''}</span>
                </div>
                <div className="job-card-actions">
                  <button
                    className="btn-view"
                    onClick={() => navigate('job', { jobId: job.id })}
                  >
                    View & Screen →
                  </button>
                  {deleteId === job.id ? (
                    <div className="confirm-delete">
                      <button className="btn-confirm-del" onClick={() => handleDelete(job.id)}>Confirm</button>
                      <button className="btn-cancel-del" onClick={() => setDeleteId(null)}>Cancel</button>
                    </div>
                  ) : (
                    <button className="btn-del" onClick={() => setDeleteId(job.id)} title="Delete job">🗑</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {error && !showForm && <div className="page-error">{error}</div>}
    </div>
  )
}
