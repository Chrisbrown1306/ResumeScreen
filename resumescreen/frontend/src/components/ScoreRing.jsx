// ScoreRing.jsx — Circular Score Indicator
// Author: Om Naik <omnaik6969@gmail.com>

import { getScoreColor } from '../utils/score.js'

export default function ScoreRing({ score, size = 56 }) {
  const r = (size - 6) / 2
  const circ = 2 * Math.PI * r
  const pct = score != null ? Math.min(100, Math.max(0, score)) : 0
  const offset = circ - (pct / 100) * circ
  const color = getScoreColor(score)

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{ flexShrink: 0, transform: 'rotate(-90deg)' }}
    >
      {/* Track */}
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none"
        stroke="rgba(255,255,255,0.06)"
        strokeWidth={5}
      />
      {/* Fill */}
      {score != null && (
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none"
          stroke={color}
          strokeWidth={5}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{
            filter: `drop-shadow(0 0 4px ${color}88)`,
            transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4,0,0.2,1)',
          }}
        />
      )}
      {/* Label */}
      <text
        x={size / 2} y={size / 2}
        textAnchor="middle"
        dominantBaseline="central"
        fill={score != null ? color : 'var(--text-muted)'}
        fontFamily="'DM Mono', monospace"
        fontSize={size < 48 ? 10 : 13}
        fontWeight="500"
        style={{ transform: `rotate(90deg)`, transformOrigin: `${size / 2}px ${size / 2}px` }}
      >
        {score != null ? score : '—'}
      </text>
    </svg>
  )
}
