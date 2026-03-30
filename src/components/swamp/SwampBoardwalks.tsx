import { memo } from 'react'
import type { Boardwalk } from '../../engine/swamp'

interface Props {
  boardwalks: Boardwalk[]
  worldW: number
  worldH: number
}

/**
 * SVG boardwalk paths — raised wooden walkways.
 * Solid boardwalks are well-maintained; rickety ones have gaps.
 */
function SwampBoardwalks({ boardwalks, worldW, worldH }: Props) {
  const hw = worldW / 2
  const hh = worldH / 2

  const pointsToPath = (pts: { x: number; y: number }[]): string => {
    if (pts.length < 2) return ''
    const abs = pts.map(p => ({ x: p.x + hw, y: p.y + hh }))
    let d = `M${abs[0].x},${abs[0].y}`
    for (let i = 1; i < abs.length; i++) {
      const prev = abs[i - 1]
      const cur = abs[i]
      const mx = (prev.x + cur.x) / 2
      const my = (prev.y + cur.y) / 2
      d += ` Q${prev.x},${prev.y} ${mx},${my}`
    }
    const last = abs[abs.length - 1]
    d += ` L${last.x},${last.y}`
    return d
  }

  return (
    <svg className="sw-boardwalks" width={worldW} height={worldH}>
      <defs>
        {/* Plank texture */}
        <pattern id="sw-planks" width="10" height="6" patternUnits="userSpaceOnUse">
          <rect width="10" height="6" fill="#8a7040" />
          <line x1="0" y1="0" x2="10" y2="0" stroke="#7a6030" strokeWidth="0.5" />
          <line x1="0" y1="3" x2="10" y2="3" stroke="rgba(0,0,0,0.08)" strokeWidth="0.3" />
          <rect x="0" y="5.5" width="10" height="0.5" fill="#6a5028" />
        </pattern>
        {/* Rickety (gaps) */}
        <pattern id="sw-planks-rickety" width="14" height="6" patternUnits="userSpaceOnUse">
          <rect width="14" height="6" fill="#7a6230" />
          <rect x="0" y="0" width="8" height="6" fill="#8a7040" />
          <rect x="9" y="0" width="4" height="6" fill="#7a6030" />
          <rect x="8" y="0" width="1" height="6" fill="rgba(30,50,30,0.5)" />
          <line x1="0" y1="0" x2="8" y2="0" stroke="#6a5028" strokeWidth="0.4" />
        </pattern>
      </defs>

      {boardwalks.map(bw => {
        const d = pointsToPath(bw.points)
        const fill = bw.solid ? 'url(#sw-planks)' : 'url(#sw-planks-rickety)'

        return (
          <g key={bw.id}>
            {/* Shadow beneath boardwalk */}
            <path
              d={d}
              fill="none"
              stroke="rgba(0,0,0,0.2)"
              strokeWidth={bw.width + 6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Support pilings (visible at curves) */}
            <path
              d={d}
              fill="none"
              stroke="#5a4020"
              strokeWidth={bw.width + 2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Plank surface */}
            <path
              d={d}
              fill="none"
              stroke={fill}
              strokeWidth={bw.width}
              strokeLinecap="butt"
              strokeLinejoin="round"
            />
            {/* Side rails */}
            <path
              d={d}
              fill="none"
              stroke="rgba(100,80,50,0.6)"
              strokeWidth={bw.width}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="0"
              style={{ strokeWidth: 2, transform: `translate(0, ${-bw.width / 2 + 1}px)` } as React.CSSProperties}
            />
            <path
              d={d}
              fill="none"
              stroke="rgba(100,80,50,0.6)"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )
      })}
    </svg>
  )
}

export default memo(SwampBoardwalks)
