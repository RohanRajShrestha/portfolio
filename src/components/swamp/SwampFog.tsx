import { memo } from 'react'
import type { FogWisp } from '../../engine/swamp'

interface Props {
  wisps: FogWisp[]
  offsetX: number
  offsetY: number
}

/** Drifting fog wisps — semi-transparent blurred ellipses */
function SwampFog({ wisps, offsetX, offsetY }: Props) {
  return (
    <div className="sw-fog-layer">
      {wisps.map(w => {
        // Fade in / fade out based on age
        const fadeIn = Math.min(1, w.age / 2)
        const fadeOut = Math.max(0, 1 - (w.age - (w.maxAge - 3)) / 3)
        const lifeFade = Math.min(fadeIn, w.age > w.maxAge - 3 ? fadeOut : 1)
        const opacity = w.opacity * lifeFade

        return (
          <div
            key={w.id}
            className="sw-fog-wisp"
            style={{
              left: w.position.x + offsetX - w.rx,
              top: w.position.y + offsetY - w.ry,
              width: w.rx * 2,
              height: w.ry * 2,
              ['--sw-fog-opacity' as string]: opacity,
            }}
          />
        )
      })}
    </div>
  )
}

export default memo(SwampFog)
