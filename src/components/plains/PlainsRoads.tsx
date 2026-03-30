import { memo } from 'react'
import type { PlainsRoad } from '../../engine/plains'

interface Props {
  roads: PlainsRoad[]
  worldW: number
  worldH: number
}

/** SVG roads with lane markings */
function PlainsRoads({ roads, worldW, worldH }: Props) {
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
    <svg className="pl-roads" width={worldW} height={worldH}>
      {roads.map(road => {
        const d = pointsToPath(road.points)
        return (
          <g key={road.id}>
            {/* Road bed */}
            <path
              d={d}
              fill="none"
              stroke="#7a7260"
              strokeWidth={road.width}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Lighter surface */}
            <path
              d={d}
              fill="none"
              stroke="#9a9080"
              strokeWidth={road.width - 8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Edge lines */}
            <path
              d={d}
              fill="none"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth={road.width - 2}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="0"
            />
            {/* Center dashes */}
            {road.dashed && (
              <path
                d={d}
                fill="none"
                stroke="rgba(255,255,200,0.35)"
                strokeWidth={2}
                strokeLinecap="round"
                strokeDasharray="18 12"
              />
            )}
          </g>
        )
      })}
    </svg>
  )
}

export default memo(PlainsRoads)
