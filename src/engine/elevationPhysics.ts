import type { CarState } from './types'
import type { Vec2 } from './vec2'
import { vec2 } from './vec2'

/* ═══════════════════════════════
   Elevation Physics
   ═══════════════════════════════
   Applies slope-based forces to the car:
   - Uphill → deceleration
   - Downhill → acceleration boost
   Uses a generic elevation sampler so it
   works with any terrain that provides
   an elevation function.
   ═══════════════════════════════ */

/**
 * Sample local gradient from an elevation function.
 * Returns a Vec2 pointing in the direction of steepest ascent.
 * Magnitude ≈ slope steepness (0 = flat, ~0.5 = steep).
 */
export function sampleGradient(
  pos: Vec2,
  getElev: (p: Vec2) => number,
  delta = 4,
): Vec2 {
  const eL = getElev({ x: pos.x - delta, y: pos.y })
  const eR = getElev({ x: pos.x + delta, y: pos.y })
  const eU = getElev({ x: pos.x, y: pos.y - delta })
  const eD = getElev({ x: pos.x, y: pos.y + delta })
  return {
    x: (eR - eL) / (delta * 2),
    y: (eD - eU) / (delta * 2),
  }
}

/**
 * Apply slope-based force to a car state.
 * 
 * `slopeStrength` controls how aggressively terrain
 * elevation affects the car (default 600 — tuned for arcade feel).
 * 
 * Call AFTER updateCarPhysics each frame.
 */
export function applySlopeForce(
  car: CarState,
  getElev: (p: Vec2) => number,
  dt: number,
  slopeStrength = 600,
): CarState {
  const grad = sampleGradient(car.position, getElev)
  const gradLen = vec2.len(grad)
  if (gradLen < 0.001) return car

  // Slope force acts like gravity on an incline.
  // Negative gradient = the car rolls downhill.
  const slopeForce = vec2.scale(grad, -slopeStrength * gradLen)

  const newVel = vec2.add(car.velocity, vec2.scale(slopeForce, dt))

  return {
    ...car,
    velocity: newVel,
    speed: vec2.dot(newVel, vec2.fromAngle(car.rotation)),
  }
}
