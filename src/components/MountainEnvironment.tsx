import { useRef, useState, useMemo } from 'react'
import type { MountainLayout, MountainCloud } from '../engine/mountain'
import { generateMountainLayout, getMountainElevation } from '../engine/mountain'
import { useGameLoop } from '../engine/useGameLoop'
import { useTerrain } from '../engine/TerrainContext'
import { terrainWidth, terrainHeight } from '../engine/terrain'
import MountainPeaks from './mountain/MountainPeaks'
import MountainRoads from './mountain/MountainRoads'
import MountainProps from './mountain/MountainProps'
import MountainClouds from './mountain/MountainClouds'
import './MountainEnvironment.css'

/* ═══════════════════════════════
   MountainEnvironment — steep peaks,
   switchback roads, parallax depth,
   snow caps, and drifting clouds
   ═══════════════════════════════ */

export default function MountainEnvironment() {
  const { terrain } = useTerrain()
  const isMountain = terrain.type === 'mountain'

  const tw = terrainWidth(terrain)
  const th = terrainHeight(terrain)

  const layout = useMemo<MountainLayout | null>(
    () => (isMountain ? generateMountainLayout(tw, th) : null),
    [isMountain, tw, th],
  )

  /* Mutable cloud positions */
  const cloudsRef = useRef<MountainCloud[]>([])
  const [cloudSnap, setCloudSnap] = useState<MountainCloud[]>([])
  const [animTime, setAnimTime] = useState(0)

  /* Seed clouds when layout changes */
  if (layout && cloudsRef.current.length === 0) {
    cloudsRef.current = layout.clouds.map(c => ({
      ...c,
      position: { ...c.position },
    }))
  }
  if (!layout && cloudsRef.current.length > 0) {
    cloudsRef.current = []
  }

  useGameLoop((time) => {
    if (!isMountain || !layout) return

    /* Drift clouds horizontally, wrap around world */
    const halfW = tw / 2
    for (const c of cloudsRef.current) {
      c.position.x += c.speed * time.delta
      if (c.position.x > halfW + c.width) {
        c.position.x = -halfW - c.width
      }
    }

    /* Throttled snapshot */
    if (time.frame % 3 === 0) {
      setCloudSnap(cloudsRef.current.map(c => ({ ...c, position: { ...c.position } })))
      setAnimTime(time.elapsed)
    }
  })

  if (!isMountain || !layout) return null

  const ox = tw / 2
  const oy = th / 2

  return (
    <div className="mt-env" style={{ width: tw, height: th }}>
      {/* Rocky ground pattern */}
      <div className="mt-ground" style={{ width: tw, height: th }} />

      <MountainPeaks peaks={layout.peaks} offsetX={ox} offsetY={oy} />
      <MountainRoads roads={layout.roads} worldW={tw} worldH={th} />
      <MountainProps props={layout.props} offsetX={ox} offsetY={oy} />
      <MountainClouds clouds={cloudSnap} offsetX={ox} offsetY={oy} />

      {/* Atmospheric haze */}
      <div className="mt-atmosphere" />
    </div>
  )
}
