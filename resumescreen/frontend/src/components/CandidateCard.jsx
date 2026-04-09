// CandidateCard.jsx — Expandable Candidate Row
// Author: Om Naik <omnaik6969@gmail.com>

import { useState } from 'react'
import ScoreRing from './ScoreRing.jsx'
import { getScoreLabel, getRankMedal, formatDate } from '../utils/score.js'
import './CandidateCard.css'

export default function CandidateCard({
  candidate, rank, isSelected, isRescoring,
  onClick, onRescore, onDelete
}) {
  const [confirmDel, setConfirmDel] = useState(false)
  const { label, cls } = getScoreLabel(candidate.score)
  const isAI = candidate.scoreMethod === 'AI'

  return (
    <div
      className={`candidate-card card ${isSelected ? 'selected' : ''}`}
      onClick={onClick}
    >
      {/* ── Main Row ───────────────────────────── */}
      <div className="cc-main">
        <div className="cc-rank">
          <span className="rank-medal">{getRankMedal(rank)}</span>
        </div>

        <ScoreRing score={candidate.score} size={52} />

        <div className="cc-info">
          <div className="cc-name-row">
            <span className="cc-name serif">{candidate.candidateName}</span>
            <span className={`badge ${cls}`}>{label}</span>
            {isAI
              ? <span className="badge badge-gold method-badge">🤖 AI</span>
              : <span className="badge badge-muted method-badge">🔑 Keyword</span>
            }
          </div>
          {candidate.candidateEmail && (
            <a
              href={`mailto:${candidate.candidateEmail}`}
              className="cc-email"
              onClick={e => e.stopPropagation()}
            >
              {candidate.candidateEmail}
            </a>
          )}
          <div className="cc-meta">
            <span>Submitted {formatDate(candidate.submittedAt)}</span>
            {candidate.scoredAt && <span>· Scored {formatDate(candidate.scoredAt)}</span>}
          </div>
        </div>

        {/* Score pill big */}
        <div className="cc-score-big">
          <span
            className="score-number mono"
            style={{ color: candidate.score != null ? 'var(--text-primary)' : 'var(--text-muted)' }}
          >
            {candidate.score ?? '—'}
          </span>
          <span className="score-outof">/100</span>
        </div>

        <div className="cc-actions" onClick={e => e.stopPropagation()}>
          <button
            className="cc-btn cc-rescore"
            onClick={() => onRescore(candidate.id)}
            disabled={isRescoring}
            title="Re-score with AI"
          >
            {isRescoring ? <span className="spinner" style={{ width: 12, height: 12 }} /> : '↻'}
          </button>
          {confirmDel ? (
            <div className="cc-confirm-del">
              <button className="cc-del-yes" onClick={() => onDelete(candidate.id)}>✓</button>
              <button className="cc-del-no" onClick={() => setConfirmDel(false)}>✕</button>
            </div>
          ) : (
            <button
              className="cc-btn cc-del"
              onClick={() => setConfirmDel(true)}
              title="Delete"
            >
              🗑
            </button>
          )}
          <button className="cc-btn cc-expand" title={isSelected ? 'Collapse' : 'Expand'}>
            {isSelected ? '▲' : '▼'}
          </button>
        </div>
      </div>

      {/* ── Expanded Panel ─────────────────────── */}
      {isSelected && (
        <div className="cc-expanded fade-up" onClick={e => e.stopPropagation()}>
          <hr className="divider" style={{ margin: '0 0 16px' }} />

          {/* AI Feedback */}
          {candidate.aiFeedback && (
            <div className="cc-feedback">
              <div className="feedback-header">
                <span className="feedback-icon">{isAI ? '🤖' : '🔑'}</span>
                <span className="feedback-label">{isAI ? 'AI Analysis' : 'Keyword Analysis'}</span>
              </div>
              <p className="feedback-text">{candidate.aiFeedback}</p>
            </div>
          )}

          {/* Resume text preview */}
          <div className="cc-resume-preview">
            <div className="resume-preview-header">
              <span className="resume-preview-label">Resume Text</span>
              <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                {candidate.resumeText.length} chars
              </span>
            </div>
            <div className="resume-preview-body">
              {candidate.resumeText.slice(0, 500)}
              {candidate.resumeText.length > 500 && (
                <span style={{ color: 'var(--text-muted)' }}> … [{candidate.resumeText.length - 500} more chars]</span>
              )}
            </div>
          </div>

          {/* Re-score button */}
          <div style={{ paddingTop: 12 }}>
            <button
              className="cc-rescore-full"
              onClick={() => onRescore(candidate.id)}
              disabled={isRescoring}
            >
              {isRescoring
                ? <><span className="spinner" style={{ width: 13, height: 13 }} /> Re-scoring…</>
                : '↻ Re-score with AI'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
