import { memo } from 'react'
import type { HillRoad } from '../../engine/hills'

interface Props {
  roads: HillRoad[]
  worldW: number
  worldH: number
}

/** SVG winding roads with optional guard-rail posts */
function HillsRoads({ roads, worldW, worldH }: Props) {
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
    <svg className="hl-roads" width={worldW} height={worldH}>
      {roads.map(road => {
        const d = pointsToPath(road.points)
        const abs = road.points.map(p => ({ x: p.x + hw, y: p.y + hh }))

        return (
          <g key={road.id}>
            {/* Shadow */}
            <path
              d={d}
              fill="none"
              stroke="rgba(0,0,0,0.1)"
              strokeWidth={road.width + 6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Road bed */}
            <path
              d={d}
              fill="none"
              stroke="#6a6a5a"
              strokeWidth={road.width}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Surface */}
            <path
              d={d}
              fill="none"
              stroke="#8a8878"
              strokeWidth={road.width - 6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Center line */}
            <path
              d={d}
              fill="none"
              stroke="rgba(255,255,200,0.3)"
              strokeWidth={2}
              strokeDasharray="14 10"
              strokeLinecap="round"
            />
            {/* Guard-rail posts */}
            {road.hasGuardRail &&
              abs.map((p, i) => (
                <circle
                  key={i}
                  className="hl-guard-post"
                  cx={p.x}
                  cy={p.y}
                  r={3}
                />
              ))}
          </g>
        )
      })}
    </svg>
  )
}

export default memo(HillsRoads)
