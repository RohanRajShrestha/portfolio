import { memo } from 'react'
import type { HillMound } from '../../engine/hills'

interface Props {
  mounds: HillMound[]
  offsetX: number
  offsetY: number
}

/** Renders hill elevation as semi-transparent radial gradient ellipses */
function HillsMounds({ mounds, offsetX, offsetY }: Props) {
  return (
    <div className="hl-mounds-layer">
      {mounds.map(m => {
        const left = m.center.x + offsetX - m.rx
        const top = m.center.y + offsetY - m.ry
        const w = m.rx * 2
        const h = m.ry * 2

        // Brighter green at higher elevation
        const baseH = 120 + m.hueShift
        const baseS = 35 + m.elevation * 25
        const baseL = 35 + m.elevation * 20
        const opacity = 0.2 + m.elevation * 0.35

        return (
          <div
            key={m.id}
            className="hl-mound"
            style={{
              left,
              top,
              width: w,
              height: h,
              background: `radial-gradient(ellipse at 45% 40%,
                hsla(${baseH}, ${baseS}%, ${baseL + 12}%, ${opacity}) 0%,
                hsla(${baseH}, ${baseS - 5}%, ${baseL}%, ${opacity * 0.6}) 50%,
                transparent 100%)`,
            }}
          />
        )
      })}
    </div>
  )
}

export default memo(HillsMounds)
