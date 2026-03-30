import { memo } from 'react'
import type { SwampPond } from '../../engine/swamp'

interface Props {
  ponds: SwampPond[]
  offsetX: number
  offsetY: number
  time: number
}

/** Dark water ponds with ripples and shimmer */
function SwampPonds({ ponds, offsetX, offsetY, time }: Props) {
  return (
    <div className="sw-ponds-layer">
      {ponds.map(p => {
        const left = p.center.x + offsetX - p.rx
        const top = p.center.y + offsetY - p.ry
        const w = p.rx * 2
        const h = p.ry * 2

        const rippleDur = 2.5 + (p.id % 3) * 0.5

        return (
          <div
            key={p.id}
            className="sw-pond"
            style={{ left, top, width: w, height: h }}
          >
            <div className="sw-pond__water" />
            {/* Concentric ripples */}
            <div
              className="sw-pond__ripple"
              style={{
                ['--sw-ripple-dur' as string]: `${rippleDur}s`,
                ['--sw-ripple-delay' as string]: '0s',
              }}
            />
            <div
              className="sw-pond__ripple"
              style={{
                ['--sw-ripple-dur' as string]: `${rippleDur}s`,
                ['--sw-ripple-delay' as string]: `${rippleDur * 0.4}s`,
              }}
            />
            <div className="sw-pond__shimmer" />
          </div>
        )
      })}
    </div>
  )
}

export default memo(SwampPonds)
