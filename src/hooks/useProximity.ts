import { useRef, useState, useCallback } from 'react'
import type { Vec2 } from '../engine/vec2'
import type { AnyWorldObject, ProximityResult } from '../engine/worldObjects'
import { findClosestObject } from '../engine/worldObjects'

/* ═══════════════════════════════
   useProximity — detects when the
   car is near a world object and
   manages the active/focused state.
   ═══════════════════════════════
   
   Usage: call `tick(carPos)` every
   frame in the game loop. Reads from
   a ref for zero-render overhead.
   React state is throttled.
   ═══════════════════════════════ */

export interface ProximityState {
  /** Currently closest in-range object (null if none) */
  nearby: ProximityResult | null
  /** Object whose panel is open (user confirmed with E key) */
  active: AnyWorldObject | null
}

export function useProximity(objects: AnyWorldObject[]) {
  const nearbyRef = useRef<ProximityResult | null>(null)
  const activeRef = useRef<AnyWorldObject | null>(null)

  /* Throttled React snapshot */
  const [state, setState] = useState<ProximityState>({
    nearby: null,
    active: null,
  })

  /**
   * Call every frame in game loop.
   * `keys` is the current InputState.keys set.
   */
  const tick = useCallback(
    (carPos: Vec2, keys: Set<string>, frame: number) => {
      const closest = findClosestObject(carPos, objects)
      nearbyRef.current = closest

      /* Toggle open/close with E key */
      if (keys.has('e') || keys.has('E')) {
        if (activeRef.current) {
          // Close if already open
          activeRef.current = null
        } else if (closest) {
          // Open closest object's panel
          activeRef.current = closest.object
        }
        // Consume the key press (prevent repeat)
        keys.delete('e')
        keys.delete('E')
      }

      /* Also close if car drives away while panel is open */
      if (activeRef.current && !closest) {
        activeRef.current = null
      }

      /* Throttled React update every 4 frames */
      if (frame % 4 === 0) {
        const nearby = nearbyRef.current
        const active = activeRef.current
        setState(prev => {
          if (prev.nearby?.object.id === nearby?.object.id && prev.active?.id === active?.id) {
            return prev // skip re-render
          }
          return { nearby, active }
        })
      }
    },
    [objects],
  )

  const close = useCallback(() => {
    activeRef.current = null
    setState(prev => ({ ...prev, active: null }))
  }, [])

  return { state, tick, close }
}
