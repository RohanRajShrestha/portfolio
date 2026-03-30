import { memo } from 'react'
import type { RiverSegment } from '../../engine/valley'
import { pointsToSvgPath } from '../../engine/valley'

/* ═══════════════════════════════
   ValleyRivers — animated water
   ═══════════════════════════════ */

interface Props {
  rivers: RiverSegment[]
  worldW: number
  worldH: number
  /** Animation time (seconds) — drives flow */
  time: number
}

const ValleyRivers = memo(function ValleyRivers({ rivers, worldW, worldH, time }: Props) {
  return (
    <svg
      className="vl-rivers"
      viewBox={`${-worldW / 2} ${-worldH / 2} ${worldW} ${worldH}`}
      width={worldW}
      height={worldH}
    >
      <defs>
        {/* Animated flow pattern */}
        <pattern
          id="vl-water-flow"
          width="40"
          height="12"
          patternUnits="userSpaceOnUse"
          patternTransform={`translate(${Math.round(time * 30) % 40}, 0)`}
        >
          <line x1="0" y1="3" x2="12" y2="3" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="20" y1="8" x2="30" y2="8" stroke="rgba(255,255,255,0.08)" strokeWidth="1" strokeLinecap="round" />
        </pattern>

        {/* Shimmer highlight */}
        <linearGradient id="vl-water-shimmer" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(200,230,255,0)" />
          <stop offset={`${30 + Math.sin(time * 0.8) * 15}%`} stopColor="rgba(200,230,255,0.08)" />
          <stop offset="100%" stopColor="rgba(200,230,255,0)" />
        </linearGradient>
      </defs>

      {rivers.map(rv => {
        const path = pointsToSvgPath(rv.points)
        const avgW = rv.widths.reduce((a, b) => a + b, 0) / rv.widths.length
        return (
          <g key={rv.id}>
            {/* River bed (dark) */}
            <path
              d={path}
              fill="none"
              stroke="#1a5276"
              strokeWidth={avgW + 10}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.4}
            />
            {/* Main water body */}
            <path
              d={path}
              fill="none"
              stroke="#2e86c1"
              strokeWidth={avgW}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.65}
            />
            {/* Surface highlight */}
            <path
              d={path}
              fill="none"
              stroke="url(#vl-water-shimmer)"
              strokeWidth={avgW - 6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Flow lines */}
            <path
              d={path}
              fill="none"
              stroke="url(#vl-water-flow)"
              strokeWidth={avgW - 4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* River banks (organic edge) */}
            <path
              d={path}
              fill="none"
              stroke="#3d7a3d"
              strokeWidth={avgW + 16}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.12}
            />
          </g>
        )
      })}
    </svg>
  )
})

export default ValleyRivers
