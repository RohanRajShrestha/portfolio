import { createContext, useContext, useRef, useState, useCallback, useMemo } from 'react'
import type { ReactNode } from 'react'
import type { TerrainType, TerrainConfig, TerrainPhysics } from './terrain'
import { TERRAIN_PRESETS } from './terrain'

/* ═══════════════════════════════
   Terrain Context — env switching
   ═══════════════════════════════ */

export type TransitionPhase = 'idle' | 'fade-out' | 'swap' | 'fade-in'

export interface TerrainContextValue {
  /** Active terrain config */
  terrain: TerrainConfig
  /** Previous terrain (available during transition for crossfade) */
  prevTerrain: TerrainConfig | null
  /** Current transition phase */
  phase: TransitionPhase
  /** 0–1 progress through the active phase */
  progress: number
  /** Whether a transition is in flight */
  transitioning: boolean
  /** Interpolated physics modifiers (lerped during transition) */
  physics: TerrainPhysics
  /** Switch to a new terrain type — triggers transition */
  switchTerrain: (type: TerrainType) => void
}

const TerrainContext = createContext<TerrainContextValue | null>(null)

/* ── Timing (ms) ── */
const FADE_OUT_MS = 350
const SWAP_MS = 80
const FADE_IN_MS = 400
const TOTAL_MS = FADE_OUT_MS + SWAP_MS + FADE_IN_MS

/* ── Lerp helper ── */
function lerpPhysics(a: TerrainPhysics, b: TerrainPhysics, t: number): TerrainPhysics {
  return {
    frictionMul:  a.frictionMul  + (b.frictionMul  - a.frictionMul)  * t,
    speedMul:     a.speedMul     + (b.speedMul     - a.speedMul)     * t,
    accelMul:     a.accelMul     + (b.accelMul     - a.accelMul)     * t,
    steeringMul:  a.steeringMul  + (b.steeringMul  - a.steeringMul)  * t,
  }
}

/* ── Provider ── */

interface TerrainProviderProps {
  initial?: TerrainType
  children: ReactNode
}

export function TerrainProvider({ initial = 'city', children }: TerrainProviderProps) {
  const [terrain, setTerrain] = useState<TerrainConfig>(TERRAIN_PRESETS[initial])
  const [prevTerrain, setPrevTerrain] = useState<TerrainConfig | null>(null)
  const [phase, setPhase] = useState<TransitionPhase>('idle')
  const [progress, setProgress] = useState(0)

  const rafRef = useRef(0)
  const startRef = useRef(0)
  const targetRef = useRef<TerrainConfig | null>(null)
  const fromPhysicsRef = useRef<TerrainPhysics>(terrain.physics)

  /* Live interpolated physics (mutated per-frame for game loop reads) */
  const physicsRef = useRef<TerrainPhysics>({ ...terrain.physics })

  const runTransition = useCallback((target: TerrainConfig) => {
    cancelAnimationFrame(rafRef.current)
    targetRef.current = target
    fromPhysicsRef.current = { ...physicsRef.current }
    setPrevTerrain(terrain)
    startRef.current = performance.now()
    setPhase('fade-out')
    setProgress(0)

    const tick = (now: number) => {
      const elapsed = now - startRef.current
      const t = Math.min(elapsed / TOTAL_MS, 1)

      /* Phase bookkeeping */
      if (elapsed < FADE_OUT_MS) {
        setPhase('fade-out')
        setProgress(elapsed / FADE_OUT_MS)
      } else if (elapsed < FADE_OUT_MS + SWAP_MS) {
        setPhase('swap')
        setProgress((elapsed - FADE_OUT_MS) / SWAP_MS)
        /* Commit the swap once at boundary */
        if (targetRef.current) {
          setTerrain(targetRef.current)
          targetRef.current = null
        }
      } else {
        setPhase('fade-in')
        setProgress((elapsed - FADE_OUT_MS - SWAP_MS) / FADE_IN_MS)
      }

      /* Interpolate physics throughout */
      physicsRef.current = lerpPhysics(
        fromPhysicsRef.current,
        target.physics,
        easeInOutCubic(t),
      )

      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        /* Done */
        physicsRef.current = { ...target.physics }
        setPhase('idle')
        setProgress(0)
        setPrevTerrain(null)
      }
    }

    rafRef.current = requestAnimationFrame(tick)
  }, [terrain])

  const switchTerrain = useCallback((type: TerrainType) => {
    const next = TERRAIN_PRESETS[type]
    if (next.type === terrain.type && phase === 'idle') return
    runTransition(next)
  }, [terrain.type, phase, runTransition])

  const value = useMemo<TerrainContextValue>(() => ({
    terrain,
    prevTerrain,
    phase,
    progress,
    transitioning: phase !== 'idle',
    physics: physicsRef.current,
    switchTerrain,
  }), [terrain, prevTerrain, phase, progress, switchTerrain])

  return (
    <TerrainContext.Provider value={value}>
      {children}
    </TerrainContext.Provider>
  )
}

export function useTerrain(): TerrainContextValue {
  const ctx = useContext(TerrainContext)
  if (!ctx) throw new Error('useTerrain must be used within <TerrainProvider>')
  return ctx
}

/**
 * Returns a ref that always holds the latest interpolated physics.
 * Designed for the game loop (reads ref.current each frame, no re-renders).
 */
export function useTerrainPhysicsRef() {
  const ctx = useContext(TerrainContext)
  if (!ctx) throw new Error('useTerrainPhysicsRef must be used within <TerrainProvider>')
  /* The physicsRef.current is mutated by the transition RAF —
     we expose ctx.physics which points to the same ref value */
  const ref = useRef(ctx.physics)
  ref.current = ctx.physics
  return ref
}

/* ── Easing ── */

function easeInOutCubic(t: number): number {
  return t < 0.5
    ? 4 * t * t * t
    : 1 - Math.pow(-2 * t + 2, 3) / 2
}
