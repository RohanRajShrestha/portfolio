import type { Vec2 } from './vec2'

/* ═══════════════════════════════
   Terrain System — types, config
   ═══════════════════════════════ */

export type TerrainType = 'city' | 'mountain' | 'valley' | 'plains' | 'swamp' | 'hills'

/* ── Obstacle placed on terrain ── */

export interface ObstacleDef {
  /** Position relative to tile origin (px) */
  offset: Vec2
  /** Width × height bounding box (px) */
  size: Vec2
  /** Visual variant key consumed by the renderer */
  kind: string
  /** If true the car fully stops on collision; otherwise just friction penalty */
  solid: boolean
}

/* ── Single terrain tile layout ── */

export interface TerrainTile {
  /** Grid column */
  col: number
  /** Grid row */
  row: number
  /** Optional per-tile elevation override (0–1 range) */
  elevation?: number
}

/* ── Per-type physics modifiers ── */

export interface TerrainPhysics {
  /** Multiplier on car friction (>1 = more slippery, <1 = stickier) */
  frictionMul: number
  /** Multiplier on max speed while on this terrain */
  speedMul: number
  /** Multiplier on acceleration */
  accelMul: number
  /** Multiplier on steering authority */
  steeringMul: number
}

/* ── Full terrain configuration ── */

export interface TerrainConfig {
  type: TerrainType
  /** Display label */
  label: string
  /** Tile size in px (square) */
  tileSize: number
  /** How many tiles wide */
  cols: number
  /** How many tiles tall */
  rows: number
  /** Base elevation for the whole terrain (0 = flat, 1 = max) */
  elevation: number
  /** Per-tile height-map — sparse; missing tiles default to base elevation */
  tiles: TerrainTile[]
  /** Physics modifiers applied while car is on this terrain */
  physics: TerrainPhysics
  /** Static obstacles */
  obstacles: ObstacleDef[]
  /** CSS class suffix for visual theming */
  theme: string
  /** Base colors for the renderer */
  palette: {
    ground: string
    groundAlt: string
    road: string
    roadMarking: string
    accent: string
  }
}

/* ═══════════════════════════════
   Helpers
   ═══════════════════════════════ */

/** Pixel width of terrain */
export function terrainWidth(cfg: TerrainConfig): number {
  return cfg.cols * cfg.tileSize
}

/** Pixel height of terrain */
export function terrainHeight(cfg: TerrainConfig): number {
  return cfg.rows * cfg.tileSize
}

/** Get elevation at a world position (bilinear from tile grid) */
export function getElevationAt(cfg: TerrainConfig, wx: number, wy: number): number {
  const col = Math.floor(wx / cfg.tileSize)
  const row = Math.floor(wy / cfg.tileSize)

  if (col < 0 || col >= cfg.cols || row < 0 || row >= cfg.rows) return cfg.elevation

  const tile = cfg.tiles.find(t => t.col === col && t.row === row)
  return tile?.elevation ?? cfg.elevation
}

/** Get physics modifiers for a terrain type */
export function getTerrainPhysics(cfg: TerrainConfig): TerrainPhysics {
  return cfg.physics
}

/* ═══════════════════════════════
   Registry — all terrain presets
   ═══════════════════════════════ */

export const TERRAIN_PRESETS: Record<TerrainType, TerrainConfig> = {
  /* ─────── City ─────── */
  city: {
    type: 'city',
    label: 'City',
    tileSize: 200,
    cols: 20,
    rows: 20,
    elevation: 0,
    tiles: [],
    physics: {
      frictionMul: 1.0,
      speedMul: 1.0,
      accelMul: 1.0,
      steeringMul: 1.0,
    },
    obstacles: [
      { offset: { x: 400, y: 200 },  size: { x: 120, y: 80 },  kind: 'building', solid: true },
      { offset: { x: 900, y: 600 },  size: { x: 100, y: 100 }, kind: 'building', solid: true },
      { offset: { x: 1600, y: 300 }, size: { x: 80, y: 140 },  kind: 'building', solid: true },
      { offset: { x: 200, y: 1200 }, size: { x: 140, y: 90 },  kind: 'building', solid: true },
      { offset: { x: 1200, y: 1000 }, size: { x: 60, y: 60 },  kind: 'hydrant',  solid: false },
      { offset: { x: 2200, y: 800 }, size: { x: 110, y: 110 }, kind: 'building', solid: true },
    ],
    theme: 'city',
    palette: {
      ground: '#2a2a3e',
      groundAlt: '#232338',
      road: '#3a3a4e',
      roadMarking: '#ffeb3b',
      accent: '#ff9800',
    },
  },

  /* ─────── Mountain ─────── */
  mountain: {
    type: 'mountain',
    label: 'Mountain',
    tileSize: 200,
    cols: 20,
    rows: 20,
    elevation: 0.4,
    tiles: [
      { col: 4, row: 3, elevation: 0.9 },
      { col: 5, row: 3, elevation: 0.85 },
      { col: 5, row: 4, elevation: 0.8 },
      { col: 10, row: 8, elevation: 0.95 },
      { col: 10, row: 9, elevation: 0.7 },
      { col: 11, row: 8, elevation: 0.75 },
      { col: 15, row: 5, elevation: 0.88 },
    ],
    physics: {
      frictionMul: 0.85,
      speedMul: 0.8,
      accelMul: 0.75,
      steeringMul: 0.9,
    },
    obstacles: [
      { offset: { x: 800, y: 600 },  size: { x: 60, y: 60 },  kind: 'rock',  solid: true },
      { offset: { x: 2000, y: 1000 }, size: { x: 80, y: 50 }, kind: 'rock',  solid: true },
      { offset: { x: 1400, y: 400 }, size: { x: 40, y: 40 },  kind: 'tree',  solid: true },
    ],
    theme: 'mountain',
    palette: {
      ground: '#3d5c4a',
      groundAlt: '#2d4a3a',
      road: '#5a5a5a',
      roadMarking: '#fff',
      accent: '#8bc34a',
    },
  },

  /* ─────── Valley ─────── */
  valley: {
    type: 'valley',
    label: 'Valley',
    tileSize: 200,
    cols: 20,
    rows: 20,
    elevation: 0.15,
    tiles: [
      { col: 8, row: 8, elevation: 0.0 },
      { col: 9, row: 8, elevation: 0.0 },
      { col: 8, row: 9, elevation: 0.0 },
      { col: 9, row: 9, elevation: 0.05 },
    ],
    physics: {
      frictionMul: 1.05,
      speedMul: 0.95,
      accelMul: 0.9,
      steeringMul: 1.0,
    },
    obstacles: [
      { offset: { x: 600, y: 800 },  size: { x: 50, y: 50 }, kind: 'tree',   solid: true },
      { offset: { x: 1800, y: 1200 }, size: { x: 40, y: 30 }, kind: 'bush',   solid: false },
      { offset: { x: 2400, y: 600 }, size: { x: 200, y: 30 }, kind: 'bridge', solid: false },
    ],
    theme: 'valley',
    palette: {
      ground: '#5a9c5a',
      groundAlt: '#4a8c4a',
      road: '#6b5a4a',
      roadMarking: '#ddd',
      accent: '#ffa07a',
    },
  },

  /* ─────── Plains ─────── */
  plains: {
    type: 'plains',
    label: 'Plains',
    tileSize: 200,
    cols: 20,
    rows: 20,
    elevation: 0.05,
    tiles: [],
    physics: {
      frictionMul: 1.1,
      speedMul: 1.1,
      accelMul: 1.05,
      steeringMul: 1.05,
    },
    obstacles: [
      { offset: { x: 1000, y: 500 }, size: { x: 30, y: 80 }, kind: 'wheat', solid: false },
      { offset: { x: 2000, y: 1500 }, size: { x: 30, y: 80 }, kind: 'wheat', solid: false },
    ],
    theme: 'plains',
    palette: {
      ground: '#8a9c5b',
      groundAlt: '#7a8c4b',
      road: '#7a7a5a',
      roadMarking: '#dce775',
      accent: '#ffd700',
    },
  },

  /* ─────── Swamp ─────── */
  swamp: {
    type: 'swamp',
    label: 'Swamp',
    tileSize: 200,
    cols: 20,
    rows: 20,
    elevation: 0.0,
    tiles: [],
    physics: {
      frictionMul: 0.7,
      speedMul: 0.6,
      accelMul: 0.65,
      steeringMul: 0.75,
    },
    obstacles: [
      { offset: { x: 500, y: 400 },  size: { x: 100, y: 100 }, kind: 'pond',   solid: false },
      { offset: { x: 1500, y: 900 }, size: { x: 80, y: 80 },   kind: 'pond',   solid: false },
      { offset: { x: 800, y: 1400 }, size: { x: 50, y: 90 },   kind: 'stump',  solid: true },
    ],
    theme: 'swamp',
    palette: {
      ground: '#2a3a2a',
      groundAlt: '#1e2e1e',
      road: '#3a4a3a',
      roadMarking: '#689f38',
      accent: '#4a6a3a',
    },
  },

  /* ─────── Hills ─────── */
  hills: {
    type: 'hills',
    label: 'Hills',
    tileSize: 200,
    cols: 20,
    rows: 20,
    elevation: 0.25,
    tiles: [
      { col: 3, row: 2, elevation: 0.55 },
      { col: 7, row: 5, elevation: 0.6 },
      { col: 12, row: 3, elevation: 0.5 },
      { col: 6, row: 10, elevation: 0.65 },
      { col: 14, row: 12, elevation: 0.55 },
      { col: 2, row: 14, elevation: 0.5 },
    ],
    physics: {
      frictionMul: 0.9,
      speedMul: 0.85,
      accelMul: 0.85,
      steeringMul: 0.95,
    },
    obstacles: [
      { offset: { x: 600, y: 400 },  size: { x: 40, y: 40 },  kind: 'tree',  solid: true },
      { offset: { x: 1400, y: 600 }, size: { x: 40, y: 40 },  kind: 'tree',  solid: true },
      { offset: { x: 2400, y: 1000 }, size: { x: 50, y: 50 }, kind: 'rock',  solid: true },
    ],
    theme: 'hills',
    palette: {
      ground: '#4a8060',
      groundAlt: '#3d7050',
      road: '#5a6a5a',
      roadMarking: '#fff',
      accent: '#81c784',
    },
  },
}
