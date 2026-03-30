import { memo } from 'react'
import type { MudPatch } from '../../engine/swamp'

interface Props {
  patches: MudPatch[]
  offsetX: number
  offsetY: number
}

/**
 * Render mud patches as brownish radial gradient ellipses
 * with animated bubbles for viscous areas.
 */
function SwampMud({ patches, offsetX, offsetY }: Props) {
  return (
    <div className="sw-mud-layer">
      {patches.map(p => {
        const left = p.center.x + offsetX - p.rx
        const top = p.center.y + offsetY - p.ry
        const w = p.rx * 2
        const h = p.ry * 2

        // More viscous → darker + more bubbles
        const bubbleCount = Math.round(p.viscosity * 5)

        return (
          <div
            key={p.id}
            className="sw-mud-patch"
            style={{
              left,
              top,
              width: w,
              height: h,
              transform: `rotate(${p.rotation}deg)`,
            }}
          >
            <div
              className="sw-mud-inner"
              style={{ opacity: 0.6 + p.viscosity * 0.4 }}
            />
            {/* Bubbling animation for high-viscosity patches */}
            {Array.from({ length: bubbleCount }).map((_, i) => {
              const bx = 20 + ((i * 37) % 60)  // % offset inside patch
              const by = 25 + ((i * 53) % 50)
              const delay = (i * 0.7) % 2.5
              const size = 3 + (i % 3) * 2
              return (
                <div
                  key={i}
                  className="sw-mud-bubble"
                  style={{
                    left: `${bx}%`,
                    top: `${by}%`,
                    width: size,
                    height: size,
                    animationDelay: `${delay}s`,
                    animationDuration: `${2 + (i % 3) * 0.5}s`,
                  }}
                />
              )
            })}
          </div>
        )
      })}
    </div>
  )
}

export default memo(SwampMud)
