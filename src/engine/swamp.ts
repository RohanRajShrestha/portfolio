import type { Vec2 } from './vec2'

/* ═══════════════════════════════
   Swamp Environment — types & logic
   ═══════════════════════════════
   Murky wetlands with mud patches,
   water ponds, fog, boardwalk paths,
   and risk/reward navigation.
   ═══════════════════════════════ */

/* ── Mud Patch (friction zone) ── */

export interface MudPatch {
  id: number
  center: Vec2
  rx: number
  ry: number
  /** 0–1 viscosity: higher = more drag */
  viscosity: number
  rotation: number
}

/* ── Water Pond (hazard) ── */

export interface SwampPond {
  id: number
  center: Vec2
  rx: number
  ry: number
  /** Ripple animation phase offset */
  phaseOffset: number
}

/* ── Boardwalk (safe raised path — risk/reward) ── */

export interface Boardwalk {
  id: string
  points: Vec2[]
  width: number
  /** True = well-maintained (bonus speed); false = rickety */
  solid: boolean
}

/* ── Fog Wisp ── */

export interface FogWisp {
  id: number
  position: Vec2
  rx: number
  ry: number
  opacity: number
  speed: number       // px/s horizontal drift
  age: number
  maxAge: number
}

/* ── Swamp Prop ── */

export interface SwampProp {
  id: number
  kind: 'dead-tree' | 'stump' | 'cattail' | 'mushroom' | 'moss-rock' | 'vine-hang' | 'lily-pad'
  position: Vec2
  scale: number
}

/* ── Full layout ── */

export interface SwampLayout {
  mudPatches: MudPatch[]
  ponds: SwampPond[]
  boardwalks: Boardwalk[]
  props: SwampProp[]
}

/* ── Helpers ── */

function seeded(n: number): number {
  return ((n * 9301 + 49297) % 233280) / 233280
}

/**
 * Check if a world-space position is inside a mud patch.
 * Returns the viscosity (0 = not in mud, 0–1 = viscosity level).
 */
export function getMudViscosity(pos: Vec2, patches: MudPatch[]): number {
  let maxV = 0
  for (const p of patches) {
    // Rotate pos into patch local space
    const rad = (-p.rotation * Math.PI) / 180
    const dx0 = pos.x - p.center.x
    const dy0 = pos.y - p.center.y
    const dx = dx0 * Math.cos(rad) - dy0 * Math.sin(rad)
    const dy = dx0 * Math.sin(rad) + dy0 * Math.cos(rad)
    const nx = dx / p.rx
    const ny = dy / p.ry
    const d2 = nx * nx + ny * ny
    if (d2 < 1) {
      const influence = (1 - d2) * p.viscosity
      if (influence > maxV) maxV = influence
    }
  }
  return maxV
}

/**
 * Check if position is on a boardwalk (safe path).
 * Returns true if within `halfW` distance of any boardwalk segment.
 */
export function isOnBoardwalk(pos: Vec2, boardwalks: Boardwalk[]): boolean {
  for (const bw of boardwalks) {
    const hw = bw.width / 2
    for (let i = 0; i < bw.points.length - 1; i++) {
      const a = bw.points[i]
      const b = bw.points[i + 1]
      // Point-to-segment distance
      const abx = b.x - a.x
      const aby = b.y - a.y
      const len2 = abx * abx + aby * aby
      if (len2 < 1) continue
      let t = ((pos.x - a.x) * abx + (pos.y - a.y) * aby) / len2
      t = Math.max(0, Math.min(1, t))
      const cx = a.x + t * abx
      const cy = a.y + t * aby
      const dx = pos.x - cx
      const dy = pos.y - cy
      if (dx * dx + dy * dy < hw * hw) return true
    }
  }
  return false
}

/** Spawn a fog wisp */
export function spawnFog(worldW: number, worldH: number, id: number): FogWisp {
  const hw = worldW / 2
  const hh = worldH / 2
  return {
    id,
    position: {
      x: (Math.random() - 0.5) * worldW,
      y: (Math.random() - 0.5) * worldH,
    },
    rx: 80 + Math.random() * 140,
    ry: 40 + Math.random() * 60,
    opacity: 0.06 + Math.random() * 0.12,
    speed: 3 + Math.random() * 8,
    age: 0,
    maxAge: 12 + Math.random() * 10,
  }
}

/** Update fog wisp each frame */
export function updateFog(fog: FogWisp, dt: number, worldW: number): FogWisp {
  const hw = worldW / 2
  let x = fog.position.x + fog.speed * dt
  if (x > hw + fog.rx) x = -hw - fog.rx
  return {
    ...fog,
    position: { x, y: fog.position.y },
    age: fog.age + dt,
  }
}

/* ═══════════════════════════════
   Layout generator
   ═══════════════════════════════ */

export function generateSwampLayout(worldW: number, worldH: number): SwampLayout {
  const hw = worldW / 2
  const hh = worldH / 2

  /* ── Mud patches (large drag zones) ── */
  const mudDefs = [
    { cx: -hw * 0.35, cy: -hh * 0.25, rxr: 0.12, ryr: 0.10, v: 0.8, rot: 10 },
    { cx:  hw * 0.30, cy:  hh * 0.20, rxr: 0.14, ryr: 0.08, v: 0.9, rot: -5 },
    { cx: -hw * 0.10, cy:  hh * 0.45, rxr: 0.10, ryr: 0.12, v: 0.7, rot: 20 },
    { cx:  hw * 0.50, cy: -hh * 0.35, rxr: 0.08, ryr: 0.09, v: 0.75, rot: -15 },
    { cx: -hw * 0.55, cy:  hh * 0.10, rxr: 0.11, ryr: 0.07, v: 0.85, rot: 5 },
    { cx:  hw * 0.15, cy: -hh * 0.55, rxr: 0.09, ryr: 0.11, v: 0.65, rot: 30 },
    { cx: -hw * 0.20, cy: -hh * 0.60, rxr: 0.07, ryr: 0.06, v: 0.70, rot: -25 },
    { cx:  hw * 0.60, cy:  hh * 0.50, rxr: 0.10, ryr: 0.08, v: 0.80, rot: 12 },
  ]

  const mudPatches: MudPatch[] = mudDefs.map((d, i) => ({
    id: i,
    center: { x: d.cx, y: d.cy },
    rx: d.rxr * worldW,
    ry: d.ryr * worldH,
    viscosity: d.v,
    rotation: d.rot,
  }))

  /* ── Water ponds (deep hazards) ── */
  const pondDefs = [
    { cx: -hw * 0.45, cy: hh * 0.35, rxr: 0.07, ryr: 0.06 },
    { cx:  hw * 0.40, cy: -hh * 0.10, rxr: 0.06, ryr: 0.05 },
    { cx: -hw * 0.05, cy: -hh * 0.35, rxr: 0.08, ryr: 0.05 },
    { cx:  hw * 0.20, cy: hh * 0.55, rxr: 0.05, ryr: 0.07 },
    { cx: -hw * 0.60, cy: -hh * 0.45, rxr: 0.04, ryr: 0.04 },
    { cx:  hw * 0.55, cy: hh * 0.10, rxr: 0.06, ryr: 0.04 },
  ]

  const ponds: SwampPond[] = pondDefs.map((d, i) => ({
    id: i,
    center: { x: d.cx, y: d.cy },
    rx: d.rxr * worldW,
    ry: d.ryr * worldH,
    phaseOffset: seeded(i * 7 + 60) * Math.PI * 2,
  }))

  /* ── Boardwalks (risk/reward paths) ── */
  const boardwalks: Boardwalk[] = [
    // Safe main boardwalk — goes around the worst mud
    {
      id: 'sw-main',
      points: [
        { x: -hw * 0.8, y: 0 },
        { x: -hw * 0.5, y: -hh * 0.15 },
        { x: -hw * 0.2, y: 0 },
        { x: hw * 0.10, y: hh * 0.10 },
        { x: hw * 0.40, y: -hh * 0.05 },
        { x: hw * 0.7, y: 0 },
      ],
      width: 50,
      solid: true,
    },
    // Secondary — rickety shortcut through a mud zone
    {
      id: 'sw-shortcut',
      points: [
        { x: -hw * 0.2, y: -hh * 0.5 },
        { x: -hw * 0.10, y: -hh * 0.25 },
        { x: hw * 0.05, y: 0 },
        { x: hw * 0.15, y: hh * 0.30 },
      ],
      width: 36,
      solid: false,
    },
    // Eastern bypass
    {
      id: 'sw-east',
      points: [
        { x: hw * 0.35, y: -hh * 0.6 },
        { x: hw * 0.45, y: -hh * 0.30 },
        { x: hw * 0.40, y: hh * 0.05 },
        { x: hw * 0.50, y: hh * 0.40 },
      ],
      width: 42,
      solid: true,
    },
  ]

  /* ── Props ── */
  const props: SwampProp[] = []
  const propKinds: SwampProp['kind'][] = [
    'dead-tree', 'stump', 'cattail', 'mushroom', 'moss-rock', 'vine-hang', 'lily-pad',
  ]
  const kindWeights = [15, 10, 25, 10, 12, 8, 20]
  const totalW = kindWeights.reduce((a, b) => a + b, 0)

  function pickKind(seed: number): SwampProp['kind'] {
    let acc = 0
    for (let k = 0; k < kindWeights.length; k++) {
      acc += kindWeights[k]
      if (seed * totalW < acc) return propKinds[k]
    }
    return 'cattail'
  }

  for (let i = 0; i < 70; i++) {
    const s1 = seeded(i * 5 + 300)
    const s2 = seeded(i * 5 + 301)
    const s3 = seeded(i * 5 + 302)
    const s4 = seeded(i * 5 + 303)

    props.push({
      id: i,
      kind: pickKind(s1),
      position: {
        x: (s2 - 0.5) * worldW * 0.9,
        y: (s3 - 0.5) * worldH * 0.9,
      },
      scale: 0.7 + s4 * 0.5,
    })
  }

  return { mudPatches, ponds, boardwalks, props }
}
