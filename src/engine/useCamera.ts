import type { Vec2 } from './vec2'
import { vec2 } from './vec2'
import type { CameraState } from './types'

/* ── Zoom curve config ── */
const ZOOM_AT_REST = 1.0
const ZOOM_AT_MAX  = 0.78          // zooms out as speed increases
const ZOOM_SPEED_REF = 380         // reference maxSpeed for full zoom-out
const ZOOM_SMOOTHING = 0.88        // how fast zoom transitions (lower = snappier)

/* ── Camera lag offset (look-ahead) ── */
const LOOK_AHEAD_PX = 60           // pixels ahead of car in velocity dir
const LOOK_AHEAD_SMOOTHING = 0.90

export function createCameraState(x = 0, y = 0, smoothing = 0.92): CameraState {
  return {
    position: vec2.create(x, y),
    zoom: 1,
    smoothing,
  }
}

/**
 * Smooth-follow camera with speed-based zoom and slight look-ahead lag.
 */
export function updateCamera(
  camera: CameraState,
  target: Vec2,
  dt: number,
  speed = 0,
  velocity: Vec2 = vec2.create(0, 0),
): CameraState {
  /* ── Look-ahead: offset target slightly in velocity direction ── */
  const spd = vec2.len(velocity)
  let lookTarget = target
  if (spd > 5) {
    const dir = vec2.scale(velocity, 1 / spd)
    const ahead = vec2.scale(dir, LOOK_AHEAD_PX * Math.min(spd / ZOOM_SPEED_REF, 1))
    lookTarget = vec2.add(target, ahead)
  }

  /* ── Position follow ── */
  const tPos = 1 - Math.pow(camera.smoothing, dt * 60)
  const tLook = 1 - Math.pow(LOOK_AHEAD_SMOOTHING, dt * 60)
  const blended = Math.max(tPos, tLook)
  const newPos = vec2.lerp(camera.position, lookTarget, blended)

  /* ── Speed-based zoom ── */
  const speedFrac = Math.min(Math.abs(speed) / ZOOM_SPEED_REF, 1)
  const targetZoom = ZOOM_AT_REST + (ZOOM_AT_MAX - ZOOM_AT_REST) * speedFrac
  const tZoom = 1 - Math.pow(ZOOM_SMOOTHING, dt * 60)
  const newZoom = camera.zoom + (targetZoom - camera.zoom) * tZoom

  return {
    ...camera,
    position: newPos,
    zoom: newZoom,
  }
}
