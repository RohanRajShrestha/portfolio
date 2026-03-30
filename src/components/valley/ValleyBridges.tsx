import { memo } from 'react'
import type { Bridge } from '../../engine/valley'

/* ═══════════════════════════════
   ValleyBridges — wooden bridges
   ═══════════════════════════════ */

interface Props {
  bridges: Bridge[]
  offsetX: number
  offsetY: number
}

const ValleyBridges = memo(function ValleyBridges({ bridges, offsetX, offsetY }: Props) {
  return (
    <div className="vl-bridges-layer">
      {bridges.map(br => (
        <div
          key={br.id}
          className="vl-bridge"
          style={{
            left: br.center.x + offsetX - br.size.x / 2,
            top: br.center.y + offsetY - br.size.y / 2,
            width: br.size.x,
            height: br.size.y,
            transform: `rotate(${br.rotation}deg)`,
          }}
        >
          {/* Planks */}
          <div className="vl-bridge__planks">
            {Array.from({ length: Math.floor(br.size.x / 8) }).map((_, i) => (
              <div
                key={i}
                className="vl-bridge__plank"
                style={{ opacity: 0.7 + ((i * 3) % 5) * 0.06 }}
              />
            ))}
          </div>
          {/* Side rails */}
          <div className="vl-bridge__rail vl-bridge__rail--top" />
          <div className="vl-bridge__rail vl-bridge__rail--bot" />
          {/* Posts */}
          <div className="vl-bridge__post vl-bridge__post--tl" />
          <div className="vl-bridge__post vl-bridge__post--tr" />
          <div className="vl-bridge__post vl-bridge__post--bl" />
          <div className="vl-bridge__post vl-bridge__post--br" />
        </div>
      ))}
    </div>
  )
})

export default ValleyBridges
