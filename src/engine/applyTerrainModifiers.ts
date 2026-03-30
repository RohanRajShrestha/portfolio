import type { CarConfig } from './types'
import type { TerrainPhysics } from './terrain'

/**
 * Apply terrain physics modifiers to a base car config.
 * Returns a new CarConfig with acceleration, maxSpeed, friction, and
 * steeringRate scaled by the terrain multipliers.
 *
 * Designed to be called each frame with the interpolated physics
 * from TerrainContext so transitions feel smooth.
 */
export function applyTerrainModifiers(
  base: CarConfig,
  tp: TerrainPhysics,
): CarConfig {
  return {
    ...base,
    acceleration:   base.acceleration   * tp.accelMul,
    maxSpeed:       base.maxSpeed       * tp.speedMul,
    reverseMaxSpeed: base.reverseMaxSpeed * tp.speedMul,
    friction:       base.friction        * tp.frictionMul,
    steeringRate:   base.steeringRate    * tp.steeringMul,
  }
}
