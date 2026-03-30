import { useMemo } from 'react'
import type { HillsLayout } from '../engine/hills'
import { generateHillsLayout } from '../engine/hills'
import { useTerrain } from '../engine/TerrainContext'
import { terrainWidth, terrainHeight } from '../engine/terrain'
import HillsMounds from './hills/HillsMounds'
import HillsRoads from './hills/HillsRoads'
import HillsProps from './hills/HillsProps'
import './HillsEnvironment.css'

/* ═══════════════════════════════
   HillsEnvironment — rolling terrain
   with curved roads, scattered trees
   and rocks
   ═══════════════════════════════ */

export default function HillsEnvironment() {
  const { terrain } = useTerrain()
  const isHills = terrain.type === 'hills'

  const tw = terrainWidth(terrain)
  const th = terrainHeight(terrain)

  const layout = useMemo<HillsLayout | null>(
    () => (isHills ? generateHillsLayout(tw, th) : null),
    [isHills, tw, th],
  )

  if (!isHills || !layout) return null

  const ox = tw / 2
  const oy = th / 2

  return (
    <div className="hl-env" style={{ width: tw, height: th }}>
      {/* Grass base */}
      <div className="hl-ground" style={{ width: tw, height: th }} />

      <HillsMounds mounds={layout.mounds} offsetX={ox} offsetY={oy} />
      <HillsRoads roads={layout.roads} worldW={tw} worldH={th} />
      <HillsProps props={layout.props} offsetX={ox} offsetY={oy} />

      {/* Misty ambient */}
      <div className="hl-mist-overlay" />
    </div>
  )
}
