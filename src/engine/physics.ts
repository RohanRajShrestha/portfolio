import type { CarState, CarConfig, InputState, Bounds } from './types'
import { vec2 } from './vec2'

/* ── Default tuning (arcade feel) ── */

export const DEFAULT_CAR_CONFIG: CarConfig = {
  acceleration: 480,
  brakeForce: 720,
  maxSpeed: 380,
  reverseMaxSpeed: 140,
  steeringRate: 3.0,
  friction: 0.96,         // velocity retained per frame @60 fps
  drag: 0.0006,
  driftThreshold: 0.6,
}

/* ── Factory ── */

export function createCarState(x = 0, y = 0, rotation = 0): CarState {
  return {
    position: vec2.create(x, y),
    rotation,
    velocity: vec2.zero(),
    speed: 0,
    throttle: 0,
    steering: 0,
    braking: false,
    drifting: false,
  }
}

/* ── Per-frame update (frame-rate independent) ── */

export function updateCarPhysics(
  prev: CarState,
  input: InputState,
  dt: number,
  config: CarConfig,
  bounds?: Bounds,
): CarState {
  const car: CarState = {
    ...prev,
    position: vec2.clone(prev.position),
    velocity: vec2.clone(prev.velocity),
  }

  // ── Map input ──
  car.throttle = (input.forward ? 1 : 0) + (input.backward ? -1 : 0)
  car.steering = (input.right ? 1 : 0) + (input.left ? -1 : 0)
  car.braking = input.brake

  const forward = vec2.fromAngle(car.rotation)

  // ── Signed speed along forward axis ──
  car.speed = vec2.dot(car.velocity, forward)

  // ── Acceleration ──
  if (car.throttle !== 0) {
    const power = car.throttle > 0
      ? config.acceleration * car.throttle
      : config.acceleration * 0.55 * car.throttle
    const limit = car.throttle > 0 ? config.maxSpeed : config.reverseMaxSpeed
    if (Math.abs(car.speed + power * dt) < limit) {
      car.velocity = vec2.add(car.velocity, vec2.scale(forward, power * dt))
    }
  }

  // ── Braking ──
  if (car.braking) {
    const spd = vec2.len(car.velocity)
    const decel = config.brakeForce * dt
    if (spd > decel) {
      car.velocity = vec2.sub(car.velocity, vec2.scale(vec2.normalize(car.velocity), decel))
    } else {
      car.velocity = vec2.zero()
    }
  }

  // ── Friction + Drag (frame-rate independent) ──
  const spd = vec2.len(car.velocity)
  if (spd > 0.5) {
    const damping = Math.pow(config.friction, dt * 60)
    const dragLoss = config.drag * spd * spd * dt
    const factor = Math.max(0, damping - dragLoss / spd)
    car.velocity = vec2.scale(car.velocity, factor)
  } else if (car.throttle === 0 && !car.braking) {
    car.velocity = vec2.zero()
  }

  // ── Steering ──
  const spdRatio = Math.min(spd / config.maxSpeed, 1)
  const turnAuth = spdRatio > 0.01 ? Math.min(spdRatio * 2.5, 1) : 0
  if (car.steering !== 0 && turnAuth > 0) {
    const dir = car.speed >= 0 ? 1 : -1
    car.rotation += car.steering * config.steeringRate * turnAuth * dir * dt
  }

  // ── Drift detection ──
  if (spdRatio > 0.05) {
    const lateral = vec2.perp(forward)
    const latSpd = Math.abs(vec2.dot(car.velocity, lateral))
    const fwdSpd = Math.abs(car.speed)
    car.drifting =
      fwdSpd > config.maxSpeed * config.driftThreshold &&
      latSpd / (fwdSpd + 0.1) > 0.12 &&
      car.steering !== 0
  } else {
    car.drifting = false
  }

  // ── Refresh signed speed ──
  car.speed = vec2.dot(car.velocity, vec2.fromAngle(car.rotation))

  // ── Integrate position ──
  car.position = vec2.add(car.position, vec2.scale(car.velocity, dt))

  // ── Boundary clamp ──
  if (bounds) {
    car.position.x = Math.max(bounds.minX, Math.min(bounds.maxX, car.position.x))
    car.position.y = Math.max(bounds.minY, Math.min(bounds.maxY, car.position.y))
  }

  return car
}
