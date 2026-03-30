import type { Vec2 } from './vec2'

/* ═══════════════════════════════
   Hills Environment — types & logic
   ═══════════════════════════════
   Rolling terrain with curved roads,
   elevation-driven visuals, and scattered
   trees / rocks on slopes.
   ═══════════════════════════════ */

/* ── Hill mound ── */

export interface HillMound {
  id: number
  center: Vec2
  /** Visual ellipse radii (px) */
  rx: number
  ry: number
  /** 0–1 normalised elevation */
  elevation: number
  /** HSL hue shift on green base [–15, 15] */
  hueShift: number
}

/* ── Road ── */

export interface HillRoad {
  id: string
  points: Vec2[]
  width: number
  /** Whether the road has guard-rail posts */
  hasGuardRail: boolean
}

/* ── Scattered prop ── */

export interface HillProp {
  id: number
  kind: 'tree-pine' | 'tree-oak' | 'rock-sm' | 'rock-lg' | 'bush' | 'wildflower'
  position: Vec2
  scale: number
}

/* ── Full layout ── */

export interface HillsLayout {
  mounds: HillMound[]
  roads: HillRoad[]
  props: HillProp[]
}

/* ── Helpers ── */

function seeded(n: number): number {
  return ((n * 9301 + 49297) % 233280) / 233280
}

/** Get local elevation for a world position using hills data. */
export function getHillElevation(pos: Vec2, mounds: HillMound[]): number {
  let maxE = 0
  for (const m of mounds) {
    const dx = (pos.x - m.center.x) / m.rx
    const dy = (pos.y - m.center.y) / m.ry
    const d2 = dx * dx + dy * dy
    if (d2 < 1) {
      // smooth dome falloff
      const influence = (1 - d2) * (1 - d2) * m.elevation
      if (influence > maxE) maxE = influence
    }
  }
  return maxE
}

/**
 * Approximate slope magnitude at `pos`.
 * Returns a value 0–1 where 0 = flat, 1 = steep.
 */
export function getHillSlope(pos: Vec2, mounds: HillMound[]): number {
  const dp = 4 // sample offset px
  const eL = getHillElevation({ x: pos.x - dp, y: pos.y }, mounds)
  const eR = getHillElevation({ x: pos.x + dp, y: pos.y }, mounds)
  const eU = getHillElevation({ x: pos.x, y: pos.y - dp }, mounds)
  const eD = getHillElevation({ x: pos.x, y: pos.y + dp }, mounds)
  const gx = (eR - eL) / (dp * 2)
  const gy = (eD - eU) / (dp * 2)
  return Math.min(1, Math.sqrt(gx * gx + gy * gy) * 12)
}

/* ═══════════════════════════════
   Layout generator
   ═══════════════════════════════ */

export function generateHillsLayout(worldW: number, worldH: number): HillsLayout {
  const hw = worldW / 2
  const hh = worldH / 2

  /* ── Hill mounds ── */
  const moundDefs = [
    { cx: -hw * 0.4,  cy: -hh * 0.35, rxr: 0.22, ryr: 0.18, e: 0.65 },
    { cx:  hw * 0.35, cy: -hh * 0.45, rxr: 0.18, ryr: 0.16, e: 0.55 },
    { cx: 0,          cy:  hh * 0.15,  rxr: 0.25, ryr: 0.20, e: 0.75 },
    { cx: -hw * 0.55, cy:  hh * 0.45,  rxr: 0.15, ryr: 0.12, e: 0.50 },
    { cx:  hw * 0.50, cy:  hh * 0.30,  rxr: 0.20, ryr: 0.15, e: 0.60 },
    { cx:  hw * 0.10, cy: -hh * 0.65,  rxr: 0.14, ryr: 0.14, e: 0.45 },
    { cx: -hw * 0.25, cy:  hh * 0.65,  rxr: 0.17, ryr: 0.13, e: 0.40 },
    { cx:  hw * 0.65, cy: -hh * 0.15,  rxr: 0.12, ryr: 0.12, e: 0.35 },
  ]

  const mounds: HillMound[] = moundDefs.map((d, i) => ({
    id: i,
    center: { x: d.cx, y: d.cy },
    rx: d.rxr * worldW,
    ry: d.ryr * worldH,
    elevation: d.e,
    hueShift: Math.round(seeded(i * 3 + 10) * 30) - 15,
  }))

  /* ── Winding roads ── */
  const roads: HillRoad[] = [
    {
      id: 'hills-main',
      points: [
        { x: -hw, y: hh * 0.1 },
        { x: -hw * 0.6, y: -hh * 0.15 },
        { x: -hw * 0.2, y: hh * 0.05 },
        { x: hw * 0.15, y: -hh * 0.2 },
        { x: hw * 0.5, y: hh * 0.15 },
        { x: hw, y: -hh * 0.1 },
      ],
      width: 56,
      hasGuardRail: true,
    },
    {
      id: 'hills-ridge',
      points: [
        { x: -hw * 0.15, y: -hh },
        { x: -hw * 0.25, y: -hh * 0.5 },
        { x: 0, y: 0 },
        { x: hw * 0.2, y: hh * 0.45 },
        { x: hw * 0.1, y: hh },
      ],
      width: 48,
      hasGuardRail: true,
    },
    {
      id: 'hills-trail',
      points: [
        { x: -hw * 0.7, y: -hh * 0.5 },
        { x: -hw * 0.45, y: -hh * 0.25 },
        { x: -hw * 0.2, y: -hh * 0.4 },
        { x: 0, y: -hh * 0.2 },
      ],
      width: 34,
      hasGuardRail: false,
    },
  ]

  /* ── Props ── */
  const props: HillProp[] = []
  const propKinds: HillProp['kind'][] = ['tree-pine', 'tree-oak', 'rock-sm', 'rock-lg', 'bush', 'wildflower']

  for (let i = 0; i < 50; i++) {
    const s1 = seeded(i * 5 + 100)
    const s2 = seeded(i * 5 + 101)
    const s3 = seeded(i * 5 + 102)
    const s4 = seeded(i * 5 + 103)

    props.push({
      id: i,
      kind: propKinds[Math.floor(s1 * propKinds.length)],
      position: {
        x: (s2 - 0.5) * worldW * 0.9,
        y: (s3 - 0.5) * worldH * 0.9,
      },
      scale: 0.7 + s4 * 0.6,
    })
  }

  return { mounds, roads, props }
}
