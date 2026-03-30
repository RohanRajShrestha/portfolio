import { memo } from 'react'
import type { MountainPeak } from '../../engine/mountain'

interface Props {
  peaks: MountainPeak[]
  offsetX: number
  offsetY: number
}

/**
 * Render mountain peaks as layered radial gradients
 * with optional snow caps. Higher peaks are brighter
 * and have a subtle inner highlight for depth.
 */
function MountainPeaks({ peaks, offsetX, offsetY }: Props) {
  return (
    <div className="mt-peaks-layer">
      {peaks.map(p => {
        const left = p.center.x + offsetX - p.rx
        const top = p.center.y + offsetY - p.ry
        const w = p.rx * 2
        const h = p.ry * 2

        // Mountain color: grey-green at base, rocky grey at high elevations
        const baseH = 140 + p.hueShift
        const baseS = Math.max(10, 30 - p.elevation * 25)
        const baseL = 28 + p.elevation * 18
        const opacity = 0.3 + p.elevation * 0.4

        // Snow cap dimensions (covers top ~30% of the peak)
        const snowR = 0.28 + p.elevation * 0.1

        return (
          <div key={p.id} style={{ position: 'absolute', left, top, width: w, height: h }}>
            {/* Peak body */}
            <div
              className="mt-peak"
              style={{
                width: w,
                height: h,
                background: `
                  radial-gradient(ellipse at 45% 35%,
                    hsla(${baseH}, ${baseS}%, ${baseL + 15}%, ${opacity * 0.7}) 0%,
                    hsla(${baseH}, ${baseS - 3}%, ${baseL}%, ${opacity}) 35%,
                    hsla(${baseH}, ${baseS - 5}%, ${baseL - 5}%, ${opacity * 0.5}) 65%,
                    transparent 100%)`,
              }}
            />

            {/* Snow cap */}
            {p.snowCap && (
              <div
                className="mt-peak__snow"
                style={{
                  width: w * snowR,
                  height: h * snowR,
                  left: w * (0.5 - snowR / 2) - w * 0.02,
                  top: h * (0.35 - snowR / 2),
                  background: `radial-gradient(ellipse at 50% 50%,
                    rgba(255, 255, 255, ${0.35 + p.elevation * 0.3}) 0%,
                    rgba(230, 240, 250, ${0.15 + p.elevation * 0.15}) 50%,
                    transparent 100%)`,
                }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

export default memo(MountainPeaks)
