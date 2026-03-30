import type { Vec2 } from './vec2'
import { vec2 } from './vec2'

/* ═══════════════════════════════
   City Environment — types & logic
   ═══════════════════════════════ */

/* ── Road Network ── */

export type RoadAxis = 'h' | 'v'          // horizontal | vertical

export interface RoadSegment {
  id: string
  axis: RoadAxis
  /** Top-left corner of road rect in world px */
  origin: Vec2
  /** Length along primary axis (px) */
  length: number
  /** Road width (px) */
  width: number
  /** Number of lanes per direction */
  lanes: number
}

export interface Intersection {
  id: string
  /** Center position in world px */
  center: Vec2
  /** Size of the intersection square */
  size: number
  /** IDs of roads meeting here */
  roads: string[]
  /** Traffic light mounted at this intersection */
  trafficLightId: string
}

/* ── Traffic Lights ── */

export type LightColor = 'red' | 'yellow' | 'green'

export interface TrafficLightPhase {
  /** Which axis gets green */
  greenAxis: RoadAxis
  color: LightColor
  duration: number          // seconds
}

export interface TrafficLight {
  id: string
  intersectionId: string
  /** Current phase index */
  phaseIdx: number
  /** Seconds remaining in current phase */
  timer: number
  phases: TrafficLightPhase[]
}

/** Standard 4-phase cycle */
const STANDARD_PHASES: TrafficLightPhase[] = [
  { greenAxis: 'h', color: 'green',  duration: 6 },
  { greenAxis: 'h', color: 'yellow', duration: 1.5 },
  { greenAxis: 'v', color: 'green',  duration: 6 },
  { greenAxis: 'v', color: 'yellow', duration: 1.5 },
]

export function createTrafficLight(id: string, intId: string, offset = 0): TrafficLight {
  const startIdx = offset % STANDARD_PHASES.length
  return {
    id,
    intersectionId: intId,
    phaseIdx: startIdx,
    timer: STANDARD_PHASES[startIdx].duration,
    phases: STANDARD_PHASES,
  }
}

export function updateTrafficLight(tl: TrafficLight, dt: number): TrafficLight {
  let timer = tl.timer - dt
  let idx = tl.phaseIdx
  while (timer <= 0) {
    idx = (idx + 1) % tl.phases.length
    timer += tl.phases[idx].duration
  }
  return { ...tl, phaseIdx: idx, timer }
}

/** What color does a given axis see at this light? */
export function getLightForAxis(tl: TrafficLight, axis: RoadAxis): LightColor {
  const phase = tl.phases[tl.phaseIdx]
  if (phase.greenAxis === axis) return phase.color
  // The perpendicular axis is always red (or red during yellow)
  return 'red'
}

/* ── Buildings ── */

export interface CityBuilding {
  id: string
  /** Top-left corner in world px */
  position: Vec2
  size: Vec2
  /** Portfolio section this building represents */
  section: string
  label: string
  color: string
  floors: number
}

/* ── AI Cars ── */

export type AIDir = 'right' | 'left' | 'down' | 'up'

export interface AICar {
  id: number
  position: Vec2
  direction: AIDir
  speed: number              // px/s
  maxSpeed: number
  /** Index into the road the car is traveling on */
  roadId: string
  /** Lane offset from center line (-1 = left lane, +1 = right lane) */
  laneOffset: number
  /** Color hue for variety */
  hue: number
  /** Whether the car is stopped at a light */
  stopped: boolean
}

/* ── Direction helpers ── */

const DIR_VEC: Record<AIDir, Vec2> = {
  right: { x: 1, y: 0 },
  left:  { x: -1, y: 0 },
  down:  { x: 0, y: 1 },
  up:    { x: 0, y: -1 },
}

const DIR_AXIS: Record<AIDir, RoadAxis> = {
  right: 'h', left: 'h', down: 'v', up: 'v',
}

export function dirToAngleDeg(dir: AIDir): number {
  switch (dir) {
    case 'right': return 0
    case 'down':  return 90
    case 'left':  return 180
    case 'up':    return 270
  }
}

/* ── AI Update ── */

const AI_STOP_DIST = 60        // px from intersection center to start checking light
const AI_COLLISION_DIST = 55   // px headroom before braking for car ahead

export function updateAICar(
  car: AICar,
  dt: number,
  intersections: Intersection[],
  trafficLights: TrafficLight[],
  allCars: AICar[],
  worldW: number,
  worldH: number,
): AICar {
  const axis = DIR_AXIS[car.direction]
  const dv = DIR_VEC[car.direction]

  let shouldStop = false

  // ── Check traffic lights ──
  for (const int of intersections) {
    const tl = trafficLights.find(l => l.intersectionId === int.id)
    if (!tl) continue

    const toInt = vec2.sub(int.center, car.position)
    const dotFwd = vec2.dot(toInt, dv)

    // Only care about intersections ahead within stopping distance
    if (dotFwd > 10 && dotFwd < AI_STOP_DIST) {
      const color = getLightForAxis(tl, axis)
      if (color === 'red' || color === 'yellow') {
        shouldStop = true
        break
      }
    }
  }

  // ── Check for car ahead (collision avoidance) ──
  if (!shouldStop) {
    for (const other of allCars) {
      if (other.id === car.id) continue
      const toOther = vec2.sub(other.position, car.position)
      const dotFwd = vec2.dot(toOther, dv)
      if (dotFwd > 5 && dotFwd < AI_COLLISION_DIST) {
        // Check lateral proximity (same lane)
        const lateral = Math.abs(
          axis === 'h' ? toOther.y : toOther.x
        )
        if (lateral < 20) {
          shouldStop = true
          break
        }
      }
    }
  }

  // ── Speed control ──
  let spd = car.speed
  if (shouldStop) {
    spd = Math.max(0, spd - 300 * dt) // decelerate
  } else {
    spd = Math.min(car.maxSpeed, spd + 150 * dt) // accelerate
  }

  // ── Move ──
  const pos = vec2.add(car.position, vec2.scale(dv, spd * dt))

  // ── Wrap around world edges ──
  const hw = worldW / 2 + 40
  const hh = worldH / 2 + 40
  if (pos.x > hw)  pos.x = -hw
  if (pos.x < -hw) pos.x = hw
  if (pos.y > hh)  pos.y = -hh
  if (pos.y < -hh) pos.y = hh

  return { ...car, position: pos, speed: spd, stopped: shouldStop }
}

/* ═══════════════════════════════
   City Layout — generates a grid
   ═══════════════════════════════ */

export interface CityLayout {
  roads: RoadSegment[]
  intersections: Intersection[]
  trafficLights: TrafficLight[]
  buildings: CityBuilding[]
  aiCars: AICar[]
}

const PORTFOLIO_SECTIONS = [
  { id: 'home',     label: '🏠 Home',      color: '#7c4dff' },
  { id: 'about',    label: '👤 About',     color: '#00bcd4' },
  { id: 'projects', label: '💼 Projects',  color: '#ff9800' },
  { id: 'gitstats', label: '📊 Git Stats', color: '#4caf50' },
  { id: 'contact',  label: '📬 Contact',   color: '#e91e63' },
]

/**
 * Generate a city layout for a given world size.
 * Creates a grid of roads with intersections, traffic lights,
 * portfolio-section buildings, and AI traffic.
 */
export function generateCityLayout(worldW: number, worldH: number): CityLayout {
  const ROAD_W = 80
  const LANE_COUNT = 2

  // Place roads at regular intervals (3 horizontal, 3 vertical)
  const hSpacing = worldH / 4
  const vSpacing = worldW / 4

  const roads: RoadSegment[] = []
  const intersections: Intersection[] = []
  const trafficLights: TrafficLight[] = []

  const hRoadYs = [hSpacing - worldH / 2, 0, -hSpacing + worldH / 2]
  const vRoadXs = [vSpacing - worldW / 2, 0, -vSpacing + worldW / 2]

  // Horizontal roads
  hRoadYs.forEach((y, i) => {
    roads.push({
      id: `h${i}`,
      axis: 'h',
      origin: { x: -worldW / 2, y: y - ROAD_W / 2 },
      length: worldW,
      width: ROAD_W,
      lanes: LANE_COUNT,
    })
  })

  // Vertical roads
  vRoadXs.forEach((x, i) => {
    roads.push({
      id: `v${i}`,
      axis: 'v',
      origin: { x: x - ROAD_W / 2, y: -worldH / 2 },
      length: worldH,
      width: ROAD_W,
      lanes: LANE_COUNT,
    })
  })

  // Intersections at every H×V crossing
  let intIdx = 0
  let tlIdx = 0
  for (const hy of hRoadYs) {
    for (const vx of vRoadXs) {
      const intId = `int${intIdx}`
      const tlId = `tl${tlIdx}`
      intersections.push({
        id: intId,
        center: { x: vx, y: hy },
        size: ROAD_W + 10,
        roads: [],
        trafficLightId: tlId,
      })
      trafficLights.push(createTrafficLight(tlId, intId, intIdx * 2))
      // Stagger phase offsets for variety
      intIdx++
      tlIdx++
    }
  }

  // Back-fill road references
  for (const int of intersections) {
    for (const rd of roads) {
      if (rd.axis === 'h' && Math.abs(int.center.y - (rd.origin.y + ROAD_W / 2)) < ROAD_W) {
        int.roads.push(rd.id)
      }
      if (rd.axis === 'v' && Math.abs(int.center.x - (rd.origin.x + ROAD_W / 2)) < ROAD_W) {
        int.roads.push(rd.id)
      }
    }
  }

  // Buildings in blocks between roads
  const buildings: CityBuilding[] = []
  const blockCenters: Vec2[] = []

  // Compute block centers (between roads)
  const allXBands = [-worldW / 2, ...vRoadXs, worldW / 2]
  const allYBands = [-worldH / 2, ...hRoadYs, worldH / 2]

  for (let i = 0; i < allXBands.length - 1; i++) {
    for (let j = 0; j < allYBands.length - 1; j++) {
      const cx = (allXBands[i] + allXBands[i + 1]) / 2
      const cy = (allYBands[j] + allYBands[j + 1]) / 2
      blockCenters.push({ x: cx, y: cy })
    }
  }

  // Place portfolio buildings in first N blocks
  const usedBlocks = blockCenters.slice(0, PORTFOLIO_SECTIONS.length)
  usedBlocks.forEach((bc, i) => {
    const sec = PORTFOLIO_SECTIONS[i]
    const w = 140 + (i % 3) * 30
    const h = 100 + (i % 2) * 40
    buildings.push({
      id: `bld-${sec.id}`,
      position: { x: bc.x - w / 2, y: bc.y - h / 2 },
      size: { x: w, y: h },
      section: sec.id,
      label: sec.label,
      color: sec.color,
      floors: 3 + (i % 4),
    })
  })

  // Add filler buildings
  for (let i = PORTFOLIO_SECTIONS.length; i < Math.min(blockCenters.length, 14); i++) {
    const bc = blockCenters[i]
    const w = 80 + (i * 17) % 60
    const h = 60 + (i * 23) % 50
    buildings.push({
      id: `bld-fill-${i}`,
      position: { x: bc.x - w / 2 + ((i * 37) % 40) - 20, y: bc.y - h / 2 + ((i * 29) % 30) - 15 },
      size: { x: w, y: h },
      section: '',
      label: '',
      color: '#3a3a5e',
      floors: 2 + (i % 3),
    })
  }

  // AI Cars — spawn on roads
  const aiCars: AICar[] = []
  let carId = 0
  const AI_HUES = [200, 30, 120, 340, 55, 280, 170, 10]

  // 2 cars per horizontal road, 2 per vertical road
  for (const rd of roads) {
    for (let li = 0; li < 2; li++) {
      const offset = (li === 0 ? -0.25 : 0.25) * rd.width
      const dir: AIDir = rd.axis === 'h'
        ? (li === 0 ? 'right' : 'left')
        : (li === 0 ? 'down' : 'up')

      const pos: Vec2 = rd.axis === 'h'
        ? { x: rd.origin.x + rd.length * (0.15 + li * 0.55), y: rd.origin.y + rd.width / 2 + offset }
        : { x: rd.origin.x + rd.width / 2 + offset, y: rd.origin.y + rd.length * (0.15 + li * 0.55) }

      aiCars.push({
        id: carId++,
        position: pos,
        direction: dir,
        speed: 60 + (carId * 17) % 40,
        maxSpeed: 80 + (carId * 13) % 50,
        roadId: rd.id,
        laneOffset: offset,
        hue: AI_HUES[carId % AI_HUES.length],
        stopped: false,
      })
    }
  }

  return { roads, intersections, trafficLights, buildings, aiCars }
}
