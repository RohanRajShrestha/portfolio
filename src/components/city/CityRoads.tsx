import { memo } from 'react'
import type { RoadSegment, Intersection } from '../../engine/city'

/* ═══════════════════════════════
   CityRoads — lanes & intersections
   ═══════════════════════════════ */

interface CityRoadsProps {
  roads: RoadSegment[]
  intersections: Intersection[]
  worldW: number
  worldH: number
}

const CityRoads = memo(function CityRoads({ roads, intersections, worldW, worldH }: CityRoadsProps) {
  return (
    <svg
      className="city-roads"
      viewBox={`${-worldW / 2} ${-worldH / 2} ${worldW} ${worldH}`}
      width={worldW}
      height={worldH}
      style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}
    >
      {/* Road surfaces */}
      {roads.map(rd => (
        <rect
          key={rd.id}
          x={rd.origin.x}
          y={rd.origin.y}
          width={rd.axis === 'h' ? rd.length : rd.width}
          height={rd.axis === 'h' ? rd.width : rd.length}
          fill="#3a3a4e"
          rx={2}
        />
      ))}

      {/* Intersection pads */}
      {intersections.map(int => (
        <rect
          key={int.id}
          x={int.center.x - int.size / 2}
          y={int.center.y - int.size / 2}
          width={int.size}
          height={int.size}
          fill="#3a3a4e"
        />
      ))}

      {/* Lane markings — center dashed line */}
      {roads.map(rd => {
        if (rd.axis === 'h') {
          const cy = rd.origin.y + rd.width / 2
          return (
            <line
              key={`${rd.id}-cl`}
              x1={rd.origin.x}
              y1={cy}
              x2={rd.origin.x + rd.length}
              y2={cy}
              stroke="#ffeb3b"
              strokeWidth={2}
              strokeDasharray="18 12"
              opacity={0.5}
            />
          )
        }
        const cx = rd.origin.x + rd.width / 2
        return (
          <line
            key={`${rd.id}-cl`}
            x1={cx}
            y1={rd.origin.y}
            x2={cx}
            y2={rd.origin.y + rd.length}
            stroke="#ffeb3b"
            strokeWidth={2}
            strokeDasharray="18 12"
            opacity={0.5}
          />
        )
      })}

      {/* Edge lines (white) */}
      {roads.map(rd => {
        const els: React.ReactElement[] = []
        if (rd.axis === 'h') {
          const y1 = rd.origin.y + 3
          const y2 = rd.origin.y + rd.width - 3
          els.push(
            <line key={`${rd.id}-e1`} x1={rd.origin.x} y1={y1} x2={rd.origin.x + rd.length} y2={y1}
              stroke="#fff" strokeWidth={1} opacity={0.12} />,
            <line key={`${rd.id}-e2`} x1={rd.origin.x} y1={y2} x2={rd.origin.x + rd.length} y2={y2}
              stroke="#fff" strokeWidth={1} opacity={0.12} />,
          )
        } else {
          const x1 = rd.origin.x + 3
          const x2 = rd.origin.x + rd.width - 3
          els.push(
            <line key={`${rd.id}-e1`} x1={x1} y1={rd.origin.y} x2={x1} y2={rd.origin.y + rd.length}
              stroke="#fff" strokeWidth={1} opacity={0.12} />,
            <line key={`${rd.id}-e2`} x1={x2} y1={rd.origin.y} x2={x2} y2={rd.origin.y + rd.length}
              stroke="#fff" strokeWidth={1} opacity={0.12} />,
          )
        }
        return els
      })}

      {/* Crosswalk stripes at intersections */}
      {intersections.map(int => {
        const s = int.size / 2
        const stripes: React.ReactElement[] = []
        // horizontal crosswalks (top & bottom of intersection)
        for (let i = -3; i <= 3; i++) {
          const cx = int.center.x + i * 8
          stripes.push(
            <line key={`${int.id}-ct-${i}`}
              x1={cx} y1={int.center.y - s - 2} x2={cx} y2={int.center.y - s + 10}
              stroke="#fff" strokeWidth={3} opacity={0.2} />,
            <line key={`${int.id}-cb-${i}`}
              x1={cx} y1={int.center.y + s - 10} x2={cx} y2={int.center.y + s + 2}
              stroke="#fff" strokeWidth={3} opacity={0.2} />,
          )
        }
        // vertical crosswalks (left & right)
        for (let i = -3; i <= 3; i++) {
          const cy = int.center.y + i * 8
          stripes.push(
            <line key={`${int.id}-cl-${i}`}
              x1={int.center.x - s - 2} y1={cy} x2={int.center.x - s + 10} y2={cy}
              stroke="#fff" strokeWidth={3} opacity={0.2} />,
            <line key={`${int.id}-cr-${i}`}
              x1={int.center.x + s - 10} y1={cy} x2={int.center.x + s + 2} y2={cy}
              stroke="#fff" strokeWidth={3} opacity={0.2} />,
          )
        }
        return <g key={`${int.id}-cw`}>{stripes}</g>
      })}
    </svg>
  )
})

export default CityRoads
