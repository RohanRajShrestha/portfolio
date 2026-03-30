import type { Vec2 } from './vec2'

/* ═══════════════════════════════
   Valley Environment — types & logic
   ═══════════════════════════════ */

/* ── River System ── */

export interface RiverSegment {
  id: string
  /** SVG path control points (world-space px) */
  points: Vec2[]
  /** River width at each point (px) — interpolated between */
  widths: number[]
  /** Flow speed for animation (0–1) */
  flowSpeed: number
}

/* ── Wooden Bridge ── */

export interface Bridge {
  id: string
  /** Center position in world px */
  center: Vec2
  /** Width × length (perpendicular to road × along road) */
  size: Vec2
  /** Rotation in degrees (0 = horizontal) */
  rotation: number
  /** Which river it crosses */
  riverId: string
}

/* ── Valley House (portfolio section) ── */

export interface ValleyHouse {
  id: string
  position: Vec2
  size: Vec2
  /** Portfolio section key */
  section: string
  label: string
  /** Roof primary color */
  roofColor: string
  /** Wall color */
  wallColor: string
  /** Number of windows across */
  windows: number
  /** Has chimney? */
  chimney: boolean
  /** Has garden/fence? */
  garden: boolean
}

/* ── Ambient decorations ── */

export type FloraKind = 'tree-oak' | 'tree-pine' | 'bush' | 'flower-patch' | 'tall-grass' | 'log'

export interface FloraItem {
  id: number
  kind: FloraKind
  position: Vec2
  scale: number
}

export type AnimalKind = 'bird' | 'butterfly' | 'rabbit'

export interface AnimalSprite {
  id: number
  kind: AnimalKind
  position: Vec2
  velocity: Vec2
  phase: number       // animation phase
  lifetime: number    // seconds alive — for loop reset
}

/* ── Wind particles ── */

export interface WindParticle {
  id: number
  position: Vec2
  velocity: Vec2
  age: number
  maxAge: number
  size: number
}

/* ── Full layout ── */

export interface ValleyLayout {
  rivers: RiverSegment[]
  bridges: Bridge[]
  houses: ValleyHouse[]
  flora: FloraItem[]
  animals: AnimalSprite[]
}

/* ═══════════════════════════════
   Helpers
   ═══════════════════════════════ */

/** Smooth cubic bezier path as SVG `d` from points */
export function pointsToSvgPath(pts: Vec2[]): string {
  if (pts.length < 2) return ''
  let d = `M ${pts[0].x} ${pts[0].y}`
  if (pts.length === 2) {
    d += ` L ${pts[1].x} ${pts[1].y}`
    return d
  }
  for (let i = 1; i < pts.length - 1; i++) {
    const prev = pts[i - 1]
    const curr = pts[i]
    const next = pts[i + 1]
    const cp1x = curr.x - (next.x - prev.x) * 0.15
    const cp1y = curr.y - (next.y - prev.y) * 0.15
    const cp2x = curr.x + (next.x - prev.x) * 0.15
    const cp2y = curr.y + (next.y - prev.y) * 0.15
    if (i === 1) d += ` Q ${cp1x} ${cp1y} ${curr.x} ${curr.y}`
    else d += ` S ${cp1x} ${cp1y} ${curr.x} ${curr.y}`
    if (i === pts.length - 2) d += ` Q ${cp2x} ${cp2y} ${next.x} ${next.y}`
  }
  return d
}

/* ── Animal update ── */

export function updateAnimal(a: AnimalSprite, dt: number, worldW: number, worldH: number): AnimalSprite {
  const hw = worldW / 2
  const hh = worldH / 2
  let { x, y } = a.position
  x += a.velocity.x * dt
  y += a.velocity.y * dt

  // Wrap around
  if (x > hw + 30) x = -hw - 30
  if (x < -hw - 30) x = hw + 30
  if (y > hh + 30) y = -hh - 30
  if (y < -hh - 30) y = hh + 30

  return {
    ...a,
    position: { x, y },
    phase: a.phase + dt * (a.kind === 'bird' ? 4 : a.kind === 'butterfly' ? 6 : 2),
    lifetime: a.lifetime + dt,
  }
}

/* ── Wind update ── */

let _wpid = 0
export function spawnWind(worldW: number, worldH: number): WindParticle {
  return {
    id: ++_wpid,
    position: { x: -worldW / 2 - 20, y: (Math.random() - 0.5) * worldH },
    velocity: { x: 40 + Math.random() * 60, y: (Math.random() - 0.5) * 10 },
    age: 0,
    maxAge: 4 + Math.random() * 3,
    size: 1 + Math.random() * 2,
  }
}

export function updateWind(p: WindParticle, dt: number): WindParticle {
  return {
    ...p,
    position: { x: p.position.x + p.velocity.x * dt, y: p.position.y + p.velocity.y * dt },
    age: p.age + dt,
  }
}

/* ═══════════════════════════════
   Layout generator
   ═══════════════════════════════ */

const PORTFOLIO_SECTIONS = [
  { id: 'home',     label: '🏠 Home',      roof: '#c0392b', wall: '#deb887' },
  { id: 'about',    label: '👤 About',     roof: '#2980b9', wall: '#f5deb3' },
  { id: 'projects', label: '💼 Projects',  roof: '#8e44ad', wall: '#ffe4c4' },
  { id: 'gitstats', label: '📊 Git Stats', roof: '#27ae60', wall: '#faebd7' },
  { id: 'contact',  label: '📬 Contact',   roof: '#d35400', wall: '#ffefd5' },
]

export function generateValleyLayout(worldW: number, worldH: number): ValleyLayout {
  const hw = worldW / 2
  const hh = worldH / 2

  /* ── Rivers ── */
  const rivers: RiverSegment[] = [
    {
      id: 'river-main',
      points: [
        { x: -hw, y: -hh * 0.2 },
        { x: -hw * 0.5, y: -hh * 0.35 },
        { x: -hw * 0.1, y: -hh * 0.1 },
        { x: hw * 0.2, y: hh * 0.15 },
        { x: hw * 0.55, y: hh * 0.05 },
        { x: hw, y: hh * 0.25 },
      ],
      widths: [30, 40, 55, 60, 50, 35],
      flowSpeed: 0.6,
    },
    {
      id: 'river-tributary',
      points: [
        { x: -hw * 0.3, y: -hh },
        { x: -hw * 0.25, y: -hh * 0.6 },
        { x: -hw * 0.1, y: -hh * 0.1 },
      ],
      widths: [20, 28, 35],
      flowSpeed: 0.45,
    },
  ]

  /* ── Bridges ── */
  const bridges: Bridge[] = [
    {
      id: 'bridge-1',
      center: { x: -hw * 0.3, y: -hh * 0.28 },
      size: { x: 70, y: 35 },
      rotation: -15,
      riverId: 'river-main',
    },
    {
      id: 'bridge-2',
      center: { x: hw * 0.35, y: hh * 0.1 },
      size: { x: 75, y: 35 },
      rotation: 8,
      riverId: 'river-main',
    },
    {
      id: 'bridge-3',
      center: { x: -hw * 0.25, y: -hh * 0.5 },
      size: { x: 50, y: 30 },
      rotation: -75,
      riverId: 'river-tributary',
    },
  ]

  /* ── Houses ── */
  const houses: ValleyHouse[] = []
  const housePositions: Vec2[] = [
    { x: -hw * 0.6, y: hh * 0.35 },
    { x: hw * 0.15, y: -hh * 0.55 },
    { x: hw * 0.6, y: -hh * 0.25 },
    { x: -hw * 0.15, y: hh * 0.55 },
    { x: hw * 0.45, y: hh * 0.5 },
  ]

  PORTFOLIO_SECTIONS.forEach((sec, i) => {
    const pos = housePositions[i % housePositions.length]
    houses.push({
      id: `house-${sec.id}`,
      position: pos,
      size: { x: 110 + (i % 3) * 20, y: 80 + (i % 2) * 15 },
      section: sec.id,
      label: sec.label,
      roofColor: sec.roof,
      wallColor: sec.wall,
      windows: 2 + (i % 2),
      chimney: i % 2 === 0,
      garden: i % 3 !== 2,
    })
  })

  /* ── Flora ── */
  const flora: FloraItem[] = []
  let fid = 0
  const floraKinds: FloraKind[] = ['tree-oak', 'tree-pine', 'bush', 'flower-patch', 'tall-grass', 'log']

  // Seed RNG (deterministic scatter)
  const seed = (n: number) => ((n * 9301 + 49297) % 233280) / 233280

  for (let i = 0; i < 80; i++) {
    const s1 = seed(i * 3 + 1)
    const s2 = seed(i * 3 + 2)
    const s3 = seed(i * 3 + 3)
    flora.push({
      id: fid++,
      kind: floraKinds[Math.floor(s3 * floraKinds.length)],
      position: { x: (s1 - 0.5) * worldW * 0.9, y: (s2 - 0.5) * worldH * 0.9 },
      scale: 0.7 + s3 * 0.6,
    })
  }

  /* ── Animals ── */
  const animals: AnimalSprite[] = []
  const animalKinds: AnimalKind[] = ['bird', 'butterfly', 'rabbit']
  for (let i = 0; i < 12; i++) {
    const s1 = seed(i * 5 + 100)
    const s2 = seed(i * 5 + 101)
    const s3 = seed(i * 5 + 102)
    const kind = animalKinds[Math.floor(s1 * animalKinds.length)]
    const spd = kind === 'bird' ? 30 + s3 * 40 : kind === 'butterfly' ? 10 + s3 * 20 : 15 + s3 * 15
    animals.push({
      id: i,
      kind,
      position: { x: (s1 - 0.5) * worldW * 0.8, y: (s2 - 0.5) * worldH * 0.8 },
      velocity: { x: spd * (s2 > 0.5 ? 1 : -1), y: (s3 - 0.5) * spd * 0.3 },
      phase: s1 * Math.PI * 2,
      lifetime: 0,
    })
  }

  return { rivers, bridges, houses, flora, animals }
}
