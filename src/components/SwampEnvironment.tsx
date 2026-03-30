import { useRef, useState, useMemo, useEffect } from 'react'
import type { SwampLayout, FogWisp } from '../engine/swamp'
import { generateSwampLayout, spawnFog, updateFog } from '../engine/swamp'
import { useGameLoop } from '../engine/useGameLoop'
import { useTerrain } from '../engine/TerrainContext'
import { terrainWidth, terrainHeight } from '../engine/terrain'
import SwampMud from './swamp/SwampMud'
import SwampPonds from './swamp/SwampPonds'
import SwampBoardwalks from './swamp/SwampBoardwalks'
import SwampProps from './swamp/SwampProps'
import SwampFog from './swamp/SwampFog'
import './SwampEnvironment.css'

/* ═══════════════════════════════
   SwampEnvironment — murky wetlands
   with mud patches, water ponds, fog,
   boardwalk paths, and swamp flora.
   ═══════════════════════════════ */

const MAX_FOG = 20
const FOG_SPAWN_INTERVAL = 0.6

export default function SwampEnvironment() {
  const { terrain } = useTerrain()
  const isSwamp = terrain.type === 'swamp'

  const tw = terrainWidth(terrain)
  const th = terrainHeight(terrain)

  const layout = useMemo<SwampLayout | null>(
    () => (isSwamp ? generateSwampLayout(tw, th) : null),
    [isSwamp, tw, th],
  )

  /* Mutable fog refs */
  const fogRef = useRef<FogWisp[]>([])
  const fogTimerRef = useRef(0)
  const fogIdRef = useRef(0)

  const [fogSnap, setFogSnap] = useState<FogWisp[]>([])
  const [animTime, setAnimTime] = useState(0)

  useEffect(() => {
    if (layout) {
      fogRef.current = []
      fogTimerRef.current = 0
      fogIdRef.current = 0
      // Pre-seed some fog
      for (let i = 0; i < 10; i++) {
        fogRef.current.push(spawnFog(tw, th, fogIdRef.current++))
      }
      setFogSnap(fogRef.current.map(f => ({ ...f, position: { ...f.position } })))
    } else {
      fogRef.current = []
      setFogSnap([])
    }
  }, [layout, tw, th])

  useGameLoop((time) => {
    if (!isSwamp || !layout) return

    /* Update fog wisps */
    fogRef.current = fogRef.current
      .map(f => updateFog(f, time.delta, tw))
      .filter(f => f.age < f.maxAge)

    /* Spawn new fog */
    fogTimerRef.current += time.delta
    if (fogTimerRef.current >= FOG_SPAWN_INTERVAL && fogRef.current.length < MAX_FOG) {
      fogRef.current.push(spawnFog(tw, th, fogIdRef.current++))
      fogTimerRef.current = 0
    }

    /* Throttled snapshot every 3 frames */
    if (time.frame % 3 === 0) {
      setFogSnap(fogRef.current.map(f => ({ ...f, position: { ...f.position } })))
      setAnimTime(time.elapsed)
    }
  })

  if (!isSwamp || !layout) return null

  const ox = tw / 2
  const oy = th / 2

  return (
    <div className="sw-env" style={{ width: tw, height: th }}>
      {/* Swamp ground */}
      <div className="sw-ground" style={{ width: tw, height: th }} />

      <SwampMud patches={layout.mudPatches} offsetX={ox} offsetY={oy} />
      <SwampPonds ponds={layout.ponds} offsetX={ox} offsetY={oy} time={animTime} />
      <SwampBoardwalks boardwalks={layout.boardwalks} worldW={tw} worldH={th} />
      <SwampProps props={layout.props} offsetX={ox} offsetY={oy} time={animTime} />
      <SwampFog wisps={fogSnap} offsetX={ox} offsetY={oy} />

      {/* Global fog overlay */}
      <div className="sw-fog-overlay" />
      {/* Vignette darkness */}
      <div className="sw-vignette" />
    </div>
  )
}
