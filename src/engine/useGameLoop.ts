import { useRef, useEffect } from 'react'
import type { GameTime } from './types'

/**
 * Drives a requestAnimationFrame loop.
 * `update` is called every frame with frame-rate-independent delta time
 * (capped at 50 ms to prevent spiral-of-death after tab backgrounding).
 */
export function useGameLoop(update: (time: GameTime) => void): void {
  const rafId = useRef(0)
  const prevTs = useRef(0)
  const time = useRef<GameTime>({ elapsed: 0, delta: 0, frame: 0 })
  const cb = useRef(update)
  cb.current = update

  useEffect(() => {
    const tick = (ts: number) => {
      if (prevTs.current === 0) prevTs.current = ts

      const dt = Math.min((ts - prevTs.current) / 1000, 0.05)
      prevTs.current = ts

      time.current.delta = dt
      time.current.elapsed += dt
      time.current.frame++

      cb.current(time.current)
      rafId.current = requestAnimationFrame(tick)
    }

    rafId.current = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId.current)
      prevTs.current = 0
      time.current = { elapsed: 0, delta: 0, frame: 0 }
    }
  }, [])
}
