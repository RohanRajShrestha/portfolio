import { memo } from 'react'
import type { WheatField } from '../../engine/plains'

interface Props {
  fields: WheatField[]
  offsetX: number
  offsetY: number
  time: number
}

/** Animated wheat fields as elliptical patches */
function PlainsWheatFields({ fields, offsetX, offsetY, time }: Props) {
  return (
    <div className="pl-fields-layer">
      {fields.map(f => {
        const left = f.position.x + offsetX - f.rx
        const top = f.position.y + offsetY - f.ry
        const w = f.rx * 2
        const h = f.ry * 2

        // Vary sway per-field
        const swayDeg = 2 + f.density * 3
        const swayPx = 1 + f.density * 2
        const swayDur = 2.5 + (f.id % 3) * 0.5

        return (
          <div
            key={f.id}
            className="pl-wheat-field"
            style={{
              left,
              top,
              width: w,
              height: h,
              transform: `rotate(${f.rotation}deg)`,
              opacity: 0.55 + f.density * 0.4,
              ['--pl-sway-deg' as string]: `${swayDeg}deg`,
              ['--pl-sway-px' as string]: `${swayPx}px`,
              ['--pl-sway-dur' as string]: `${swayDur}s`,
              ['--pl-wave-angle' as string]: `${75 + f.id * 5}deg`,
            }}
          >
            <div className="pl-wheat-inner" />
          </div>
        )
      })}
    </div>
  )
}

export default memo(PlainsWheatFields)
