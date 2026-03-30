import type { Vec2 } from './vec2'

/* ═══════════════════════════════
   Plains Environment — types & logic
   ═══════════════════════════════
   Open grasslands with long straight
   roads, wheat fields, sparse obstacles,
   and wind-swept ambience.
   ═══════════════════════════════ */

/* ── Road ── */

export interface PlainsRoad {
  id: string
  /** SVG path points (world px) */
  points: Vec2[]
  width: number
  dashed: boolean
}

/* ── Wheat Field ── */

export interface WheatField {
  id: number
  position: Vec2
  /** Ellipse radii */
  rx: number
  ry: number
  density: number       // 0–1 visual density
  rotation: number      // degrees
}

/* ── Scenic landmark ── */

export interface PlainsLandmark {
  id: number
  kind: 'windmill' | 'silo' | 'fence-row' | 'hay-bale' | 'signpost'
  position: Vec2
  scale: number
}

/* ── Full layout ── */

export interface PlainsLayout {
  roads: PlainsRoad[]
  wheatFields: WheatField[]
  landmarks: PlainsLandmark[]
}

/* ── Helpers ── */

/** Deterministic seeded pseudo-random */
function seeded(n: number): number {
  return ((n * 9301 + 49297) % 233280) / 233280
}

/* ═══════════════════════════════
   Layout generator
   ═══════════════════════════════ */

export function generatePlainsLayout(worldW: number, worldH: number): PlainsLayout {
  const hw = worldW / 2
  const hh = worldH / 2

  /* ── Roads: long straights + gentle curve ── */
  const roads: PlainsRoad[] = [
    // Main east-west highway
    {
      id: 'plains-hw',
      points: [
        { x: -hw, y: 0 },
        { x: -hw * 0.4, y: -hh * 0.05 },
        { x: 0, y: 0 },
        { x: hw * 0.4, y: hh * 0.04 },
        { x: hw, y: 0 },
      ],
      width: 70,
      dashed: true,
    },
    // North-south path
    {
      id: 'plains-ns',
      points: [
        { x: hw * 0.1, y: -hh },
        { x: hw * 0.05, y: -hh * 0.3 },
        { x: 0, y: 0 },
        { x: -hw * 0.05, y: hh * 0.35 },
        { x: -hw * 0.1, y: hh },
      ],
      width: 55,
      dashed: true,
    },
    // Diagonal farm track
    {
      id: 'plains-diag',
      points: [
        { x: -hw * 0.7, y: -hh * 0.6 },
        { x: -hw * 0.3, y: -hh * 0.2 },
        { x: hw * 0.1, y: hh * 0.15 },
        { x: hw * 0.6, y: hh * 0.55 },
      ],
      width: 40,
      dashed: false,
    },
  ]

  /* ── Wheat fields ── */
  const wheatFields: WheatField[] = []
  const fieldPositions = [
    { x: -hw * 0.55, y: -hh * 0.4 },
    { x: hw * 0.45, y: -hh * 0.35 },
    { x: -hw * 0.3, y: hh * 0.5 },
    { x: hw * 0.55, y: hh * 0.3 },
    { x: hw * 0.15, y: -hh * 0.6 },
    { x: -hw * 0.65, y: hh * 0.2 },
    { x: hw * 0.35, y: hh * 0.65 },
  ]

  fieldPositions.forEach((pos, i) => {
    const s = seeded(i * 7 + 40)
    wheatFields.push({
      id: i,
      position: pos,
      rx: 120 + s * 100,
      ry: 80 + seeded(i * 7 + 41) * 60,
      density: 0.5 + s * 0.5,
      rotation: Math.floor(seeded(i * 7 + 42) * 30) - 15,
    })
  })

  /* ── Landmarks ── */
  const landmarks: PlainsLandmark[] = [
    { id: 0, kind: 'windmill', position: { x: -hw * 0.35, y: -hh * 0.55 }, scale: 1.2 },
    { id: 1, kind: 'silo',    position: { x: hw * 0.6, y: -hh * 0.15 },  scale: 1.0 },
    { id: 2, kind: 'hay-bale', position: { x: hw * 0.2, y: hh * 0.4 },   scale: 0.9 },
    { id: 3, kind: 'hay-bale', position: { x: hw * 0.25, y: hh * 0.45 },  scale: 1.1 },
    { id: 4, kind: 'signpost', position: { x: -hw * 0.05, y: -hh * 0.02 }, scale: 1.0 },
    { id: 5, kind: 'fence-row', position: { x: -hw * 0.5, y: hh * 0.1 },  scale: 1.0 },
    { id: 6, kind: 'fence-row', position: { x: hw * 0.45, y: -hh * 0.5 }, scale: 1.0 },
    { id: 7, kind: 'windmill', position: { x: hw * 0.7, y: hh * 0.6 },   scale: 0.9 },
  ]

  return { roads, wheatFields, landmarks }
}
