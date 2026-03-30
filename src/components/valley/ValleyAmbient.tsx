import { memo } from 'react'
import type { FloraItem, AnimalSprite, WindParticle } from '../../engine/valley'

/* ═══════════════════════════════
   ValleyAmbient — flora, fauna, wind
   ═══════════════════════════════ */

interface Props {
  flora: FloraItem[]
  animals: AnimalSprite[]
  wind: WindParticle[]
  offsetX: number
  offsetY: number
  time: number
}

const ValleyAmbient = memo(function ValleyAmbient({ flora, animals, wind, offsetX, offsetY, time }: Props) {
  return (
    <>
      {/* ── Flora ── */}
      <div className="vl-flora-layer">
        {flora.map(f => (
          <div
            key={f.id}
            className={`vl-flora vl-flora--${f.kind}`}
            style={{
              left: f.position.x + offsetX,
              top: f.position.y + offsetY,
              transform: `translate(-50%, -50%) scale(${f.scale})`,
              '--vl-sway': `${Math.sin(time * 1.2 + f.id * 0.7) * 2}deg`,
            } as React.CSSProperties}
          />
        ))}
      </div>

      {/* ── Animals ── */}
      <div className="vl-animals-layer">
        {animals.map(a => {
          const wingPhase = Math.sin(a.phase) * 0.5 + 0.5
          const flipX = a.velocity.x < 0 ? -1 : 1
          return (
            <div
              key={a.id}
              className={`vl-animal vl-animal--${a.kind}`}
              style={{
                left: a.position.x + offsetX,
                top: a.position.y + offsetY,
                transform: `translate(-50%, -50%) scaleX(${flipX})`,
                '--vl-wing': wingPhase,
                '--vl-hop': `${Math.sin(a.phase * 2) * 3}px`,
              } as React.CSSProperties}
            />
          )
        })}
      </div>

      {/* ── Wind particles ── */}
      <div className="vl-wind-layer">
        {wind.map(w => {
          const life = 1 - w.age / w.maxAge
          return (
            <div
              key={w.id}
              className="vl-wind"
              style={{
                left: w.position.x + offsetX,
                top: w.position.y + offsetY,
                width: w.size * 12,
                height: w.size,
                opacity: life * 0.25,
              }}
            />
          )
        })}
      </div>
    </>
  )
})

export default ValleyAmbient
