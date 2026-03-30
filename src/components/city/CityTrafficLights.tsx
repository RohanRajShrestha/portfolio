import { memo } from 'react'
import type { Intersection, TrafficLight } from '../../engine/city'
import { getLightForAxis } from '../../engine/city'

/* ═══════════════════════════════
   CityTrafficLights — per intersection
   ═══════════════════════════════ */

interface CityTrafficLightsProps {
  intersections: Intersection[]
  trafficLights: TrafficLight[]
  offsetX: number
  offsetY: number
}

const LIGHT_COLORS: Record<string, string> = {
  red:    '#ff1744',
  yellow: '#ffd600',
  green:  '#00e676',
}

const LIGHT_GLOW: Record<string, string> = {
  red:    '0 0 8px 2px rgba(255,23,68,0.6)',
  yellow: '0 0 8px 2px rgba(255,214,0,0.6)',
  green:  '0 0 8px 2px rgba(0,230,118,0.6)',
}

const CityTrafficLights = memo(function CityTrafficLights({
  intersections,
  trafficLights,
  offsetX,
  offsetY,
}: CityTrafficLightsProps) {
  return (
    <div className="city-tl-layer">
      {intersections.map(int => {
        const tl = trafficLights.find(l => l.intersectionId === int.id)
        if (!tl) return null

        const hColor = getLightForAxis(tl, 'h')
        const vColor = getLightForAxis(tl, 'v')
        const hs = int.size / 2 + 6

        // 4 signal heads around the intersection
        const heads: { x: number; y: number; color: string; rot: number }[] = [
          // top-right — governs vertical (approaching from top → down)
          { x: int.center.x + hs, y: int.center.y - hs, color: vColor, rot: 0 },
          // bottom-left — governs vertical (approaching from bottom → up)
          { x: int.center.x - hs, y: int.center.y + hs, color: vColor, rot: 180 },
          // top-left — governs horizontal (approaching from left → right)
          { x: int.center.x - hs, y: int.center.y - hs, color: hColor, rot: 270 },
          // bottom-right — governs horizontal (approaching from right → left)
          { x: int.center.x + hs, y: int.center.y + hs, color: hColor, rot: 90 },
        ]

        return heads.map((h, i) => (
          <div
            key={`${int.id}-tl-${i}`}
            className="city-tl"
            style={{
              left: h.x + offsetX,
              top: h.y + offsetY,
              transform: `translate(-50%, -50%) rotate(${h.rot}deg)`,
            }}
          >
            <div className="city-tl__pole" />
            <div className="city-tl__head">
              <div
                className="city-tl__lamp"
                style={{
                  background: LIGHT_COLORS[h.color],
                  boxShadow: LIGHT_GLOW[h.color],
                }}
              />
            </div>
          </div>
        ))
      })}
    </div>
  )
})

export default CityTrafficLights
