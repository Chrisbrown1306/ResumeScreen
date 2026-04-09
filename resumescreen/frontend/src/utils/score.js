// score.js — Score display helpers
// Author: Om Naik <omnaik6969@gmail.com>

export function getScoreLabel(score) {
  if (score === null || score === undefined) return { label: 'Unscored', cls: 'badge-muted' }
  if (score >= 90) return { label: 'Exceptional', cls: 'badge-emerald' }
  if (score >= 75) return { label: 'Strong Match', cls: 'badge-emerald' }
  if (score >= 60) return { label: 'Good Match', cls: 'badge-gold' }
  if (score >= 40) return { label: 'Partial Match', cls: 'badge-amber' }
  return { label: 'Weak Match', cls: 'badge-rose' }
}

export function getScoreColor(score) {
  if (score === null || score === undefined) return 'var(--text-muted)'
  if (score >= 75) return 'var(--emerald)'
  if (score >= 60) return '#84cc16'
  if (score >= 40) return 'var(--amber)'
  return 'var(--rose)'
}

export function getScoreClass(score) {
  if (score === null || score === undefined) return ''
  if (score >= 75) return 'score-high'
  if (score >= 60) return 'score-good'
  if (score >= 40) return 'score-medium'
  return 'score-low'
}

export function getRankMedal(index) {
  if (index === 0) return '🥇'
  if (index === 1) return '🥈'
  if (index === 2) return '🥉'
  return `#${index + 1}`
}

export function formatDate(dateStr) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  })
}
