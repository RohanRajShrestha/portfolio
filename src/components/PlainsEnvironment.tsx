import { useRef, useState, useMemo } from 'react'
import type { PlainsLayout } from '../engine/plains'
import { generatePlainsLayout } from '../engine/plains'
import { useGameLoop } from '../engine/useGameLoop'
import { useTerrain } from '../engine/TerrainContext'
import { terrainWidth, terrainHeight } from '../engine/terrain'
import PlainsRoads from './plains/PlainsRoads'
import PlainsWheatFields from './plains/PlainsWheatFields'
import PlainsLandmarks from './plains/PlainsLandmarks'
import './PlainsEnvironment.css'

/* ═══════════════════════════════
   PlainsEnvironment — open grasslands
   with long roads, wheat fields, and
   sparse landmarks + wind animation
   ═══════════════════════════════ */

export default function PlainsEnvironment() {
  const { terrain } = useTerrain()
  const isPlains = terrain.type === 'plains'

  const tw = terrainWidth(terrain)
  const th = terrainHeight(terrain)

  const layout = useMemo<PlainsLayout | null>(
    () => (isPlains ? generatePlainsLayout(tw, th) : null),
    [isPlains, tw, th],
  )

  /* Elapsed time for wind animations */
  const [animTime, setAnimTime] = useState(0)

  /* Wind-sway phase tracking (mutable ref) */
  const windPhaseRef = useRef(0)

  useGameLoop((time) => {
    if (!isPlains) return
    windPhaseRef.current = time.elapsed
    if (time.frame % 3 === 0) {
      setAnimTime(time.elapsed)
    }
  })

  if (!isPlains || !layout) return null

  const ox = tw / 2
  const oy = th / 2

  return (
    <div className="pl-env" style={{ width: tw, height: th }}>
      {/* Prairie ground pattern */}
      <div className="pl-ground" style={{ width: tw, height: th }} />

      <PlainsRoads roads={layout.roads} worldW={tw} worldH={th} />
      <PlainsWheatFields fields={layout.wheatFields} offsetX={ox} offsetY={oy} time={animTime} />
      <PlainsLandmarks landmarks={layout.landmarks} offsetX={ox} offsetY={oy} time={animTime} />

      {/* Dust haze ambient */}
      <div className="pl-haze-overlay" />
    </div>
  )
}
