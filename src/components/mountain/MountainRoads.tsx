import { memo } from 'react'
import type { MountainRoad } from '../../engine/mountain'

interface Props {
  roads: MountainRoad[]
  worldW: number
  worldH: number
}

/**
 * SVG mountain roads — paved (smooth) and gravel (textured)
 * with optional guard-rail posts at control points.
 */
function MountainRoads({ roads, worldW, worldH }: Props) {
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
    <svg className="mt-roads" width={worldW} height={worldH}>
      <defs>
        {/* Gravel texture pattern */}
        <pattern id="mt-gravel" width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="#7a7568" />
          <circle cx="1" cy="2" r="0.6" fill="#6a6558" />
          <circle cx="4" cy="1" r="0.5" fill="#8a8578" />
          <circle cx="3" cy="4" r="0.7" fill="#6a6558" />
          <circle cx="5" cy="5" r="0.4" fill="#8a8578" />
        </pattern>
      </defs>

      {roads.map(road => {
        const d = pointsToPath(road.points)
        const isPaved = road.kind === 'paved'
        const abs = road.points.map(p => ({ x: p.x + hw, y: p.y + hh }))

        return (
          <g key={road.id}>
            {/* Shadow */}
            <path
              d={d}
              fill="none"
              stroke="rgba(0,0,0,0.15)"
              strokeWidth={road.width + 8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Road bed */}
            <path
              d={d}
              fill="none"
              stroke={isPaved ? '#5a5a52' : '#7a7568'}
              strokeWidth={road.width}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Surface */}
            <path
              d={d}
              fill="none"
              stroke={isPaved ? '#6a6a60' : 'url(#mt-gravel)'}
              strokeWidth={road.width - 6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Edge markings (paved only) */}
            {isPaved && (
              <path
                d={d}
                fill="none"
                stroke="rgba(255,255,255,0.15)"
                strokeWidth={road.width - 2}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="0"
              />
            )}
            {/* Center line */}
            <path
              d={d}
              fill="none"
              stroke={isPaved ? 'rgba(255,255,200,0.3)' : 'rgba(200,180,140,0.15)'}
              strokeWidth={isPaved ? 2 : 1.5}
              strokeDasharray={isPaved ? '16 10' : '8 12'}
              strokeLinecap="round"
            />
            {/* Guard-rail posts */}
            {road.hasGuardRail && abs.map((p, i) => (
              <g key={i}>
                <circle
                  className="mt-guard-post"
                  cx={p.x}
                  cy={p.y}
                  r={3.5}
                />
                {/* Reflector dot */}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={1.2}
                  fill="rgba(255,200,100,0.6)"
                />
              </g>
            ))}
          </g>
        )
      })}
    </svg>
  )
}

export default memo(MountainRoads)
