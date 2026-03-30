import { useRef, useState, useMemo, useEffect } from 'react'
import type { ValleyLayout, AnimalSprite, WindParticle } from '../engine/valley'
import { generateValleyLayout, updateAnimal, spawnWind, updateWind } from '../engine/valley'
import { useGameLoop } from '../engine/useGameLoop'
import { useTerrain } from '../engine/TerrainContext'
import { terrainWidth, terrainHeight } from '../engine/terrain'
import ValleyRivers from './valley/ValleyRivers'
import ValleyBridges from './valley/ValleyBridges'
import ValleyHouses from './valley/ValleyHouses'
import ValleyAmbient from './valley/ValleyAmbient'
import './ValleyEnvironment.css'

/* ═══════════════════════════════
   ValleyEnvironment — composes all
   valley sub-systems and runs their
   simulation in the shared game loop
   ═══════════════════════════════ */

const MAX_WIND = 30
const WIND_SPAWN_INTERVAL = 0.35  // seconds

export default function ValleyEnvironment() {
  const { terrain } = useTerrain()
  const isValley = terrain.type === 'valley'

  const tw = terrainWidth(terrain)
  const th = terrainHeight(terrain)

  const layout = useMemo<ValleyLayout | null>(
    () => (isValley ? generateValleyLayout(tw, th) : null),
    [isValley, tw, th],
  )

  /* Mutable sim refs */
  const animalsRef = useRef<AnimalSprite[]>([])
  const windRef = useRef<WindParticle[]>([])
  const windTimerRef = useRef(0)

  /* Throttled React snapshots */
  const [animalsSnap, setAnimalsSnap] = useState<AnimalSprite[]>([])
  const [windSnap, setWindSnap] = useState<WindParticle[]>([])
  const [animTime, setAnimTime] = useState(0)

  useEffect(() => {
    if (layout) {
      animalsRef.current = layout.animals.map(a => ({ ...a, position: { ...a.position } }))
      windRef.current = []
      windTimerRef.current = 0
      setAnimalsSnap(animalsRef.current)
      setWindSnap([])
    } else {
      animalsRef.current = []
      windRef.current = []
    }
  }, [layout])

  useGameLoop((time) => {
    if (!layout || !isValley) return

    /* Animals */
    animalsRef.current = animalsRef.current.map(a => updateAnimal(a, time.delta, tw, th))

    /* Wind particles */
    windTimerRef.current += time.delta
    if (windTimerRef.current >= WIND_SPAWN_INTERVAL && windRef.current.length < MAX_WIND) {
      windRef.current.push(spawnWind(tw, th))
      windTimerRef.current = 0
    }
    windRef.current = windRef.current
      .map(p => updateWind(p, time.delta))
      .filter(p => p.age < p.maxAge)

    /* Throttled snapshot every 3 frames */
    if (time.frame % 3 === 0) {
      setAnimalsSnap(animalsRef.current.map(a => ({ ...a, position: { ...a.position } })))
      setWindSnap(windRef.current.map(w => ({ ...w, position: { ...w.position } })))
      setAnimTime(time.elapsed)
    }
  })

  if (!isValley || !layout) return null

  const ox = tw / 2
  const oy = th / 2

  return (
    <div className="vl-env" style={{ width: tw, height: th }}>
      {/* Grass ground overlay */}
      <div className="vl-ground" style={{ width: tw, height: th }} />

      <ValleyRivers rivers={layout.rivers} worldW={tw} worldH={th} time={animTime} />
      <ValleyBridges bridges={layout.bridges} offsetX={ox} offsetY={oy} />
      <ValleyHouses houses={layout.houses} offsetX={ox} offsetY={oy} />
      <ValleyAmbient
        flora={layout.flora}
        animals={animalsSnap}
        wind={windSnap}
        offsetX={ox}
        offsetY={oy}
        time={animTime}
      />

      {/* Sunset ambient overlay */}
      <div className="vl-ambient-overlay" />
    </div>
  )
}
