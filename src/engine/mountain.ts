import type { Vec2 } from './vec2'

/* ═══════════════════════════════
   Mountain Environment — types & logic
   ═══════════════════════════════
   Steep peaks with snow caps, switchback
   roads, parallax depth illusion, and
   slope-based physics.
   ═══════════════════════════════ */

/* ── Mountain Peak ── */

export interface MountainPeak {
  id: number
  center: Vec2
  /** Ellipse radii (px) */
  rx: number
  ry: number
  /** 0–1 normalised elevation (peaks go very high) */
  elevation: number
  /** If true, peak has snow cap above a threshold */
  snowCap: boolean
  /** HSL hue shift on base mountain green/grey [–15, 15] */
  hueShift: number
}

/* ── Road ── */

export interface MountainRoad {
  id: string
  points: Vec2[]
  width: number
  /** Road type affects rendering style */
  kind: 'paved' | 'gravel'
  hasGuardRail: boolean
}

/* ── Prop ── */

export interface MountainProp {
  id: number
  kind: 'pine' | 'pine-cluster' | 'boulder' | 'cliff-face' | 'cabin' | 'flag'
  position: Vec2
  /** Local elevation at this position (drives parallax scale) */
  elevation: number
  scale: number
}

/* ── Cloud ── */

export interface MountainCloud {
  id: number
  position: Vec2
  width: number
  height: number
  speed: number // px/s horizontal drift
  opacity: number
}

/* ── Full layout ── */

export interface MountainLayout {
  peaks: MountainPeak[]
  roads: MountainRoad[]
  props: MountainProp[]
  clouds: MountainCloud[]
}

/* ── Helpers ── */

function seeded(n: number): number {
  return ((n * 9301 + 49297) % 233280) / 233280
}

/**
 * Get local elevation at a world-space position using mountain peaks.
 * Uses smooth dome falloff — identical pattern to hills but with
 * steeper peaks (higher elevation values & sharper falloff).
 */
export function getMountainElevation(pos: Vec2, peaks: MountainPeak[]): number {
  let maxE = 0
  for (const p of peaks) {
    const dx = (pos.x - p.center.x) / p.rx
    const dy = (pos.y - p.center.y) / p.ry
    const d2 = dx * dx + dy * dy
    if (d2 < 1) {
      // Sharper falloff than hills: cubic instead of quadratic
      const t = 1 - d2
      const influence = t * t * t * p.elevation
      if (influence > maxE) maxE = influence
    }
  }
  return maxE
}

/**
 * Parallax scale factor for a given elevation.
 * Higher elevation → larger scale → "closer to camera" illusion.
 */
export function parallaxScale(elevation: number): number {
  return 1 + elevation * 0.35
}

/* ═══════════════════════════════
   Layout generator
   ═══════════════════════════════ */

export function generateMountainLayout(worldW: number, worldH: number): MountainLayout {
  const hw = worldW / 2
  const hh = worldH / 2

  /* ── Peaks ── */
  const peakDefs = [
    // Main summit — tallest
    { cx: 0,           cy: -hh * 0.2,  rxr: 0.20, ryr: 0.18, e: 0.95, snow: true },
    // Flanking peaks
    { cx: -hw * 0.45,  cy: -hh * 0.05, rxr: 0.18, ryr: 0.16, e: 0.80, snow: true },
    { cx:  hw * 0.40,  cy:  hh * 0.10, rxr: 0.16, ryr: 0.14, e: 0.75, snow: true },
    // Ridgeline
    { cx: -hw * 0.15,  cy:  hh * 0.35, rxr: 0.22, ryr: 0.15, e: 0.60, snow: false },
    { cx:  hw * 0.25,  cy: -hh * 0.55, rxr: 0.14, ryr: 0.12, e: 0.70, snow: true },
    // Lower foothills
    { cx: -hw * 0.60,  cy:  hh * 0.50, rxr: 0.15, ryr: 0.13, e: 0.40, snow: false },
    { cx:  hw * 0.60,  cy:  hh * 0.45, rxr: 0.13, ryr: 0.11, e: 0.35, snow: false },
    { cx: -hw * 0.30,  cy: -hh * 0.60, rxr: 0.12, ryr: 0.10, e: 0.50, snow: false },
    { cx:  hw * 0.55,  cy: -hh * 0.35, rxr: 0.11, ryr: 0.10, e: 0.45, snow: false },
    { cx: -hw * 0.65,  cy: -hh * 0.40, rxr: 0.10, ryr: 0.09, e: 0.55, snow: false },
  ]

  const peaks: MountainPeak[] = peakDefs.map((d, i) => ({
    id: i,
    center: { x: d.cx, y: d.cy },
    rx: d.rxr * worldW,
    ry: d.ryr * worldH,
    elevation: d.e,
    snowCap: d.snow,
    hueShift: Math.round(seeded(i * 3 + 50) * 30) - 15,
  }))

  /* ── Switchback / winding mountain roads ── */
  const roads: MountainRoad[] = [
    // Main switchback climbing from west to summit
    {
      id: 'mtn-switchback',
      points: [
        { x: -hw,          y: hh * 0.3 },
        { x: -hw * 0.65,   y: hh * 0.2 },
        { x: -hw * 0.4,    y: -hh * 0.1 },
        { x: -hw * 0.6,    y: -hh * 0.25 },
        { x: -hw * 0.3,    y: -hh * 0.35 },
        { x: -hw * 0.05,   y: -hh * 0.15 },
        { x: hw * 0.05,    y: -hh * 0.25 },
      ],
      width: 52,
      kind: 'paved',
      hasGuardRail: true,
    },
    // Eastern descent
    {
      id: 'mtn-descent',
      points: [
        { x: hw * 0.05,    y: -hh * 0.25 },
        { x: hw * 0.25,    y: -hh * 0.1 },
        { x: hw * 0.15,    y: hh * 0.15 },
        { x: hw * 0.40,    y: hh * 0.05 },
        { x: hw * 0.55,    y: hh * 0.30 },
        { x: hw,           y: hh * 0.25 },
      ],
      width: 48,
      kind: 'paved',
      hasGuardRail: true,
    },
    // Northern ridge trail
    {
      id: 'mtn-ridge',
      points: [
        { x: -hw * 0.35,   y: -hh * 0.55 },
        { x: -hw * 0.10,   y: -hh * 0.65 },
        { x: hw * 0.15,    y: -hh * 0.50 },
        { x: hw * 0.35,    y: -hh * 0.60 },
        { x: hw * 0.55,    y: -hh * 0.40 },
      ],
      width: 36,
      kind: 'gravel',
      hasGuardRail: false,
    },
    // Southern valley connector
    {
      id: 'mtn-valley',
      points: [
        { x: -hw * 0.50,   y: hh * 0.55 },
        { x: -hw * 0.25,   y: hh * 0.45 },
        { x: 0,            y: hh * 0.50 },
        { x: hw * 0.30,    y: hh * 0.40 },
        { x: hw * 0.55,    y: hh * 0.50 },
      ],
      width: 42,
      kind: 'paved',
      hasGuardRail: false,
    },
  ]

  /* ── Props ── */
  const props: MountainProp[] = []
  const propKinds: MountainProp['kind'][] = ['pine', 'pine-cluster', 'boulder', 'cliff-face', 'cabin', 'flag']
  const kindWeights = [30, 20, 25, 10, 5, 3] // weighted distribution
  const totalW = kindWeights.reduce((a, b) => a + b, 0)

  function pickKind(seed: number): MountainProp['kind'] {
    let acc = 0
    for (let k = 0; k < kindWeights.length; k++) {
      acc += kindWeights[k]
      if (seed * totalW < acc) return propKinds[k]
    }
    return 'pine'
  }

  for (let i = 0; i < 65; i++) {
    const s1 = seeded(i * 5 + 200)
    const s2 = seeded(i * 5 + 201)
    const s3 = seeded(i * 5 + 202)
    const s4 = seeded(i * 5 + 203)

    const pos = {
      x: (s2 - 0.5) * worldW * 0.9,
      y: (s3 - 0.5) * worldH * 0.9,
    }
    const elev = getMountainElevation(pos, peaks)

    props.push({
      id: i,
      kind: pickKind(s1),
      position: pos,
      elevation: elev,
      scale: 0.7 + s4 * 0.6,
    })
  }

  /* ── Drifting clouds ── */
  const clouds: MountainCloud[] = []
  for (let i = 0; i < 8; i++) {
    const s1 = seeded(i * 4 + 400)
    const s2 = seeded(i * 4 + 401)
    const s3 = seeded(i * 4 + 402)
    clouds.push({
      id: i,
      position: {
        x: (s1 - 0.5) * worldW,
        y: -hh * 0.3 + s2 * hh * 0.5,
      },
      width: 100 + s3 * 120,
      height: 30 + s3 * 25,
      speed: 8 + seeded(i * 4 + 403) * 14,
      opacity: 0.15 + seeded(i * 4 + 404) * 0.2,
    })
  }

  return { peaks, roads, props, clouds }
}
