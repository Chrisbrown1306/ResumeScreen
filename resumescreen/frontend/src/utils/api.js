// api.js — ResumeScreen API Client
// Author: Om Naik <omnaik6969@gmail.com>

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080'

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  if (!res.ok) {
    let msg = `HTTP ${res.status}`
    try { const e = await res.json(); msg = e.message || e.error || msg } catch {}
    throw new Error(msg)
  }
  if (res.status === 204) return null
  return res.json()
}

// ── Jobs ─────────────────────────────────────────
export const api = {
  // Jobs
  getJobs:      ()       => request('/api/jobs'),
  getJob:       (id)     => request(`/api/jobs/${id}`),
  createJob:    (body)   => request('/api/jobs', { method: 'POST', body: JSON.stringify(body) }),
  deleteJob:    (id)     => request(`/api/jobs/${id}`, { method: 'DELETE' }),

  // Resumes
  submitResume: (jobId, body)  => request(`/api/jobs/${jobId}/resumes`, { method: 'POST', body: JSON.stringify(body) }),
  getCandidates:(jobId)        => request(`/api/jobs/${jobId}/resumes`),
  getResume:    (id)           => request(`/api/resumes/${id}`),
  rescoreResume:(id)           => request(`/api/resumes/${id}/score`, { method: 'POST' }),
  deleteResume: (id)           => request(`/api/resumes/${id}`, { method: 'DELETE' }),
}
