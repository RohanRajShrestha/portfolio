import { memo, useMemo } from 'react'
import type { TerrainConfig, ObstacleDef } from '../engine/terrain'
import { terrainWidth, terrainHeight } from '../engine/terrain'
import './Terrain.css'

/* ═══════════════════════════════
   Terrain — rendered surface
   ═══════════════════════════════ */

interface TerrainProps {
  config: TerrainConfig
}

/* ── Obstacle renderers by kind ── */

function ObstacleEl({ o }: { o: ObstacleDef }) {
  const base = `tr-obs tr-obs--${o.kind}`
  return (
    <div
      className={`${base}${o.solid ? ' tr-obs--solid' : ''}`}
      style={{
        left: o.offset.x,
        top: o.offset.y,
        width: o.size.x,
        height: o.size.y,
      }}
    />
  )
}

/** Grid tiles — rendered as CSS-grid cells with per-tile shading */
function TileGrid({ config }: { config: TerrainConfig }) {
  const { cols, rows, tileSize, elevation, tiles, palette } = config

  const cells = useMemo(() => {
    const lookup = new Map<string, number>()
    for (const t of tiles) lookup.set(`${t.col},${t.row}`, t.elevation ?? elevation)

    const out: { key: string; bg: string }[] = []
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const elev = lookup.get(`${c},${r}`) ?? elevation
        const checker = (c + r) % 2 === 0
        const baseColor = checker ? palette.ground : palette.groundAlt
        // Elevation lightens or darkens the base
        const lift = Math.round(elev * 18)
        const bg = `color-mix(in srgb, ${baseColor}, white ${lift}%)`
        out.push({ key: `${c}-${r}`, bg })
      }
    }
    return out
  }, [cols, rows, tileSize, elevation, tiles, palette])

  return (
    <div
      className="tr-grid"
      style={{
        gridTemplateColumns: `repeat(${cols}, ${tileSize}px)`,
        gridTemplateRows: `repeat(${rows}, ${tileSize}px)`,
      }}
    >
      {cells.map(cell => (
        <div key={cell.key} className="tr-cell" style={{ background: cell.bg }} />
      ))}
    </div>
  )
}

/** Road network — decorative paths across terrain */
function RoadLayer({ config }: { config: TerrainConfig }) {
  const w = terrainWidth(config)
  const h = terrainHeight(config)
  const { road, roadMarking } = config.palette
  const ts = config.tileSize

  return (
    <svg className="tr-roads" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
      {/* Horizontal road */}
      <rect x={0} y={h / 2 - ts * 0.3} width={w} height={ts * 0.6} fill={road} />
      <line
        x1={0} y1={h / 2}
        x2={w}  y2={h / 2}
        stroke={roadMarking}
        strokeWidth={2}
        strokeDasharray="20 14"
        opacity={0.5}
      />

      {/* Vertical road */}
      <rect x={w / 2 - ts * 0.3} y={0} width={ts * 0.6} height={h} fill={road} />
      <line
        x1={w / 2} y1={0}
        x2={w / 2} y2={h}
        stroke={roadMarking}
        strokeWidth={2}
        strokeDasharray="20 14"
        opacity={0.5}
      />

      {/* Intersection fill */}
      <rect
        x={w / 2 - ts * 0.3}
        y={h / 2 - ts * 0.3}
        width={ts * 0.6}
        height={ts * 0.6}
        fill={road}
      />
    </svg>
  )
}

/** Height overlay — semi-transparent gradient for elevated tiles */
function ElevationOverlay({ config }: { config: TerrainConfig }) {
  const elevated = config.tiles.filter(t => (t.elevation ?? 0) > config.elevation + 0.1)
  if (elevated.length === 0) return null

  const ts = config.tileSize

  return (
    <div className="tr-elevation">
      {elevated.map(t => {
        const elev = t.elevation ?? config.elevation
        const opacity = (elev - config.elevation) * 0.35
        return (
          <div
            key={`${t.col}-${t.row}`}
            className="tr-elev-patch"
            style={{
              left: t.col * ts,
              top: t.row * ts,
              width: ts,
              height: ts,
              opacity,
            }}
          />
        )
      })}
    </div>
  )
}

/* ── Main component ── */

const Terrain = memo(function Terrain({ config }: TerrainProps) {
  const w = terrainWidth(config)
  const h = terrainHeight(config)

  return (
    <div
      className={`tr tr--${config.theme}`}
      style={{ width: w, height: h }}
      data-terrain={config.type}
    >
      <TileGrid config={config} />
      <RoadLayer config={config} />
      <ElevationOverlay config={config} />

      {/* Obstacles */}
      <div className="tr-obstacles">
        {config.obstacles.map((o, i) => (
          <ObstacleEl key={`${o.kind}-${i}`} o={o} />
        ))}
      </div>

      {/* Theme ambient layer (CSS-driven per theme) */}
      <div className="tr-ambient" />
    </div>
  )
})

export default Terrain
