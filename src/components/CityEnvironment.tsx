import { useRef, useState, useMemo, useEffect } from 'react'
import type { CityLayout, TrafficLight as TLState, AICar } from '../engine/city'
import { generateCityLayout, updateTrafficLight, updateAICar } from '../engine/city'
import { useGameLoop } from '../engine/useGameLoop'
import { useTerrain } from '../engine/TerrainContext'
import { terrainWidth, terrainHeight } from '../engine/terrain'
import CityRoads from './city/CityRoads'
import CityTrafficLights from './city/CityTrafficLights'
import CityBuildings from './city/CityBuildings'
import CityAICars from './city/CityAICars'
import './CityEnvironment.css'

/* ═══════════════════════════════
   CityEnvironment — composes all
   city sub-systems and runs their
   simulation in the shared game loop
   ═══════════════════════════════ */

export default function CityEnvironment() {
  const { terrain } = useTerrain()
  const isCity = terrain.type === 'city'

  const tw = terrainWidth(terrain)
  const th = terrainHeight(terrain)

  // Generate layout once per city activation
  const layout = useMemo<CityLayout | null>(
    () => (isCity ? generateCityLayout(tw, th) : null),
    [isCity, tw, th],
  )

  // Mutable sim state (refs for 60fps — no re-renders)
  const tlRef = useRef<TLState[]>([])
  const aiRef = useRef<AICar[]>([])

  // Snapshot state for React rendering (throttled)
  const [tlSnap, setTlSnap] = useState<TLState[]>([])
  const [aiSnap, setAiSnap] = useState<AICar[]>([])

  // Seed refs when layout changes
  useEffect(() => {
    if (layout) {
      tlRef.current = layout.trafficLights.map(tl => ({ ...tl }))
      aiRef.current = layout.aiCars.map(c => ({ ...c }))
      setTlSnap(tlRef.current)
      setAiSnap(aiRef.current)
    } else {
      tlRef.current = []
      aiRef.current = []
    }
  }, [layout])

  // Simulation loop
  useGameLoop((time) => {
    if (!layout || !isCity) return

    // Update traffic lights
    tlRef.current = tlRef.current.map(tl => updateTrafficLight(tl, time.delta))

    // Update AI cars
    aiRef.current = aiRef.current.map(car =>
      updateAICar(car, time.delta, layout.intersections, tlRef.current, aiRef.current, tw, th),
    )

    // Throttled React snapshot every 3 frames
    if (time.frame % 3 === 0) {
      setTlSnap([...tlRef.current])
      setAiSnap(aiRef.current.map(c => ({ ...c, position: { ...c.position } })))
    }
  })

  if (!isCity || !layout) return null

  // Center offset: world coords → CSS absolute coords (world center = tw/2, th/2)
  const ox = tw / 2
  const oy = th / 2

  return (
    <div className="city-env" style={{ width: tw, height: th }}>
      <CityRoads
        roads={layout.roads}
        intersections={layout.intersections}
        worldW={tw}
        worldH={th}
      />
      <CityBuildings buildings={layout.buildings} offsetX={ox} offsetY={oy} />
      <CityTrafficLights
        intersections={layout.intersections}
        trafficLights={tlSnap}
        offsetX={ox}
        offsetY={oy}
      />
      <CityAICars cars={aiSnap} offsetX={ox} offsetY={oy} />
    </div>
  )
}
