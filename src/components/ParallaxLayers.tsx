import { forwardRef, useMemo } from 'react'
import './ParallaxLayers.css'

/* ────────────────────────────────────────────────
   Background layer — very distant, moves slowly.
   Decorative stars / grid dots.
   ──────────────────────────────────────────────── */

interface Props {
  worldW: number
  worldH: number
}

function seededRandom(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807 + 0) % 2147483647
    return (s - 1) / 2147483646
  }
}

/* ── Background: star field ── */

export const ParallaxBg = forwardRef<HTMLDivElement, Props>(({ worldW, worldH }, ref) => {
  const stars = useMemo(() => {
    const rng = seededRandom(42)
    const count = Math.min(Math.floor((worldW * worldH) / 40000), 300)
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: rng() * worldW - worldW / 2,
      y: rng() * worldH - worldH / 2,
      r: 1 + rng() * 2,
      opacity: 0.15 + rng() * 0.4,
      delay: rng() * 4,
    }))
  }, [worldW, worldH])

  return (
    <div ref={ref} className="parallax-bg" style={{ willChange: 'transform' }}>
      <div className="parallax-bg__field">
        {stars.map((s) => (
          <div
            key={s.id}
            className="parallax-bg__star"
            style={{
              left: s.x + worldW / 2,
              top: s.y + worldH / 2,
              width: s.r * 2,
              height: s.r * 2,
              opacity: s.opacity,
              animationDelay: `${s.delay}s`,
            }}
          />
        ))}
      </div>
    </div>
  )
})
ParallaxBg.displayName = 'ParallaxBg'

/* ── Midground: subtle ground texture dots ── */

export const ParallaxMid = forwardRef<HTMLDivElement, Props>(({ worldW, worldH }, ref) => {
  const dots = useMemo(() => {
    const rng = seededRandom(137)
    const count = Math.min(Math.floor((worldW * worldH) / 60000), 200)
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: rng() * worldW - worldW / 2,
      y: rng() * worldH - worldH / 2,
      size: 3 + rng() * 6,
      opacity: 0.06 + rng() * 0.12,
    }))
  }, [worldW, worldH])

  return (
    <div ref={ref} className="parallax-mid" style={{ willChange: 'transform' }}>
      <div className="parallax-mid__field">
        {dots.map((d) => (
          <div
            key={d.id}
            className="parallax-mid__dot"
            style={{
              left: d.x + worldW / 2,
              top: d.y + worldH / 2,
              width: d.size,
              height: d.size,
              opacity: d.opacity,
            }}
          />
        ))}
      </div>
    </div>
  )
})
ParallaxMid.displayName = 'ParallaxMid'

/* ── Foreground: drifting dust / particles ── */

export const ParallaxFg = forwardRef<HTMLDivElement, Props>(({ worldW, worldH }, ref) => {
  const particles = useMemo(() => {
    const rng = seededRandom(999)
    const count = Math.min(Math.floor((worldW * worldH) / 80000), 80)
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: rng() * worldW - worldW / 2,
      y: rng() * worldH - worldH / 2,
      size: 2 + rng() * 3,
      opacity: 0.08 + rng() * 0.15,
      duration: 6 + rng() * 10,
      delay: rng() * 8,
    }))
  }, [worldW, worldH])

  return (
    <div ref={ref} className="parallax-fg" style={{ willChange: 'transform' }}>
      <div className="parallax-fg__field">
        {particles.map((p) => (
          <div
            key={p.id}
            className="parallax-fg__particle"
            style={{
              left: p.x + worldW / 2,
              top: p.y + worldH / 2,
              width: p.size,
              height: p.size,
              opacity: p.opacity,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}
      </div>
    </div>
  )
})
ParallaxFg.displayName = 'ParallaxFg'
