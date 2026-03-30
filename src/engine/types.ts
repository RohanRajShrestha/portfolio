import type { Vec2 } from './vec2'

/* ── Car ── */

export interface CarConfig {
  acceleration: number      // px/s²
  brakeForce: number        // px/s²
  maxSpeed: number          // px/s
  reverseMaxSpeed: number   // px/s
  steeringRate: number      // rad/s base turn speed
  friction: number          // per-frame velocity retention at 60 fps (0–1)
  drag: number              // quadratic drag coefficient
  driftThreshold: number    // speed fraction above which drift is possible
}

export interface CarState {
  position: Vec2
  rotation: number          // radians — 0 = right, π/2 = down
  velocity: Vec2
  speed: number             // signed: positive = forward
  throttle: number          // -1 .. 1
  steering: number          // -1 (left) .. 1 (right)
  braking: boolean
  drifting: boolean
}

/* ── Camera ── */

export interface CameraState {
  position: Vec2
  zoom: number
  smoothing: number         // 0 = instant, ~0.92 = smooth follow
}

/* ── Input ── */

export interface InputState {
  forward: boolean
  backward: boolean
  left: boolean
  right: boolean
  brake: boolean
  keys: Set<string>
}

/* ── World ── */

export interface Bounds {
  minX: number
  maxX: number
  minY: number
  maxY: number
}

/* ── Timing ── */

export interface GameTime {
  elapsed: number           // total seconds since start
  delta: number             // seconds since last tick
  frame: number             // frame counter
}
