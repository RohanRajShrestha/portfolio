import { useRef, useState, useMemo } from 'react'
import {
  createCarState,
  updateCarPhysics,
  DEFAULT_CAR_CONFIG,
  createCameraState,
  updateCamera,
  useGameLoop,
  useInput,
  useTerrain,
  useTerrainPhysicsRef,
  applyTerrainModifiers,
  terrainWidth,
  terrainHeight,
  applySlopeForce,
  generateHillsLayout,
  getHillElevation,
  generateMountainLayout,
  getMountainElevation,
  generateSwampLayout,
  getMudViscosity,
  isOnBoardwalk,
  generateWorldObjects,
  vec2,
  type Bounds,
} from '../engine'
import { useProximity } from '../hooks/useProximity'
import { projects, skills, aboutData, contactData, personalInfo } from '../data/portfolioData'
import GameCar from './GameCar'
import Terrain from './Terrain'
import TerrainTransition from './TerrainTransition'
import CityEnvironment from './CityEnvironment'
import ValleyEnvironment from './ValleyEnvironment'
import PlainsEnvironment from './PlainsEnvironment'
import HillsEnvironment from './HillsEnvironment'
import MountainEnvironment from './MountainEnvironment'
import SwampEnvironment from './SwampEnvironment'
import WorldObjects from './WorldObjects'
import { ParallaxBg, ParallaxMid, ParallaxFg } from './ParallaxLayers'
import './GameWorld.css'

const RAD_TO_DEG = 180 / Math.PI

/* ── Parallax follow rates (fraction of camera offset) ── */
const PARALLAX_BG_RATE  = 0.25
const PARALLAX_MID_RATE = 0.6
// Foreground = 1.0 (same as main world layer)

export default function GameWorld() {
  const viewportRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<HTMLDivElement>(null)
  const carElRef = useRef<HTMLDivElement>(null)
  const bgRef = useRef<HTMLDivElement>(null)
  const midRef = useRef<HTMLDivElement>(null)
  const fgRef = useRef<HTMLDivElement>(null)

  const { terrain } = useTerrain()
  const terrainPhysicsRef = useTerrainPhysicsRef()

  const tw = terrainWidth(terrain)
  const th = terrainHeight(terrain)

  const worldBounds: Bounds = {
    minX: -tw / 2,
    maxX: tw / 2,
    minY: -th / 2,
    maxY: th / 2,
  }

  const carState = useRef(createCarState(0, 0, 0))
  const cameraState = useRef(createCameraState(0, 0))
  const input = useInput()

  /* Hills layout (stable ref for elevation sampling) */
  const hillsLayout = useMemo(
    () => (terrain.type === 'hills' ? generateHillsLayout(tw, th) : null),
    [terrain.type, tw, th],
  )

  /* Mountain layout (stable ref for elevation sampling) */
  const mountainLayout = useMemo(
    () => (terrain.type === 'mountain' ? generateMountainLayout(tw, th) : null),
    [terrain.type, tw, th],
  )

  /* Swamp layout (stable ref for mud/boardwalk sampling) */
  const swampLayout = useMemo(
    () => (terrain.type === 'swamp' ? generateSwampLayout(tw, th) : null),
    [terrain.type, tw, th],
  )

  /* World objects (portfolio items placed in the world) */
  const worldObjects = useMemo(
    () => generateWorldObjects(
      tw, th,
      projects,
      skills.map(s => ({ name: s.name, color: s.color, icon: (s.icon as unknown as { displayName?: string })?.displayName || s.name })),
      aboutData.stats,
      {
        heading: contactData.heading,
        text: contactData.text,
        email: personalInfo.email,
        location: contactData.location,
        phone: contactData.phone,
        github: personalInfo.github,
        linkedin: personalInfo.linkedin,
      },
    ),
    [tw, th],
  )

  const { state: proximity, tick: proximityTick, close: closePanel } = useProximity(worldObjects)

  /* Throttled HUD state (updated every 6 frames) */
  const [speed, setSpeed] = useState(0)
  const [drifting, setDrifting] = useState(false)

  useGameLoop((time) => {
    /* ── Terrain-modified car config ── */
    const modifiedConfig = applyTerrainModifiers(
      DEFAULT_CAR_CONFIG,
      terrainPhysicsRef.current,
    )

    /* ── Physics ── */
    carState.current = updateCarPhysics(
      carState.current,
      input.current,
      time.delta,
      modifiedConfig,
      worldBounds,
    )

    /* ── Slope force (hills elevation) ── */
    if (hillsLayout) {
      const mounds = hillsLayout.mounds
      carState.current = applySlopeForce(
        carState.current,
        (p) => getHillElevation(p, mounds),
        time.delta,
      )
    }

    /* ── Slope force (mountain elevation — steeper, strength 900) ── */
    if (mountainLayout) {
      const peaks = mountainLayout.peaks
      carState.current = applySlopeForce(
        carState.current,
        (p) => getMountainElevation(p, peaks),
        time.delta,
        900,
      )
    }

    /* ── Swamp mud drag / boardwalk bonus ── */
    if (swampLayout) {
      const pos = carState.current.position
      const onBoard = isOnBoardwalk(pos, swampLayout.boardwalks)
      if (onBoard) {
        // Boardwalk gives slight speed recovery (counteract swamp base penalties)
        const spd = vec2.len(carState.current.velocity)
        if (spd > 0.5) {
          const boost = 1 + 0.15 * time.delta * 60 // ~15% boost per frame @60fps
          carState.current = {
            ...carState.current,
            velocity: vec2.scale(carState.current.velocity, Math.min(boost, 1.004)),
          }
        }
      } else {
        // Mud viscosity → extra drag on top of base terrain physics
        const visc = getMudViscosity(pos, swampLayout.mudPatches)
        if (visc > 0) {
          const mudDrag = Math.pow(1 - visc * 0.4, time.delta * 60)
          carState.current = {
            ...carState.current,
            velocity: vec2.scale(carState.current.velocity, mudDrag),
            speed: carState.current.speed * mudDrag,
          }
        }
      }
    }

    /* ── Camera ── */
    cameraState.current = updateCamera(
      cameraState.current,
      carState.current.position,
      time.delta,
      carState.current.speed,
      carState.current.velocity,
    )

    /* ── Apply DOM transforms (bypasses React render for 60 fps) ── */
    const car = carState.current
    const cam = cameraState.current

    if (carElRef.current) {
      carElRef.current.style.transform =
        `translate(${car.position.x}px, ${car.position.y}px) rotate(${car.rotation * RAD_TO_DEG}deg)`
    }

    if (worldRef.current && viewportRef.current) {
      const vw = viewportRef.current.clientWidth
      const vh = viewportRef.current.clientHeight
      const z = cam.zoom

      /* Main world layer: full follow + zoom */
      const tx = vw / 2 - cam.position.x * z
      const ty = vh / 2 - cam.position.y * z
      worldRef.current.style.transform =
        `translate(${tx}px, ${ty}px) scale(${z})`

      /* Parallax background — very slow follow */
      if (bgRef.current) {
        const bx = vw / 2 - cam.position.x * PARALLAX_BG_RATE * z
        const by = vh / 2 - cam.position.y * PARALLAX_BG_RATE * z
        bgRef.current.style.transform =
          `translate(${bx}px, ${by}px) scale(${z})`
      }

      /* Parallax midground — medium follow */
      if (midRef.current) {
        const mx = vw / 2 - cam.position.x * PARALLAX_MID_RATE * z
        const my = vh / 2 - cam.position.y * PARALLAX_MID_RATE * z
        midRef.current.style.transform =
          `translate(${mx}px, ${my}px) scale(${z})`
      }

      /* Parallax foreground — slightly ahead of world */
      if (fgRef.current) {
        const fx = vw / 2 - cam.position.x * z
        const fy = vh / 2 - cam.position.y * z
        fgRef.current.style.transform =
          `translate(${fx}px, ${fy}px) scale(${z})`
      }
    }

    /* ── Throttled HUD refresh ── */
    if (time.frame % 6 === 0) {
      setSpeed(Math.abs(car.speed))
      setDrifting(car.drifting)
    }

    /* ── Proximity detection ── */
    proximityTick(car.position, input.current.keys, time.frame)
  })

  const kmh = Math.round(speed * 0.5)

  return (
    <div ref={viewportRef} className="gw-viewport">
      {/* ── Parallax background layer (stars / distant decor) ── */}
      <ParallaxBg ref={bgRef} worldW={tw} worldH={th} />

      {/* ── Parallax midground layer (subtle ground texture) ── */}
      <ParallaxMid ref={midRef} worldW={tw} worldH={th} />

      {/* ── Main world layer ── */}
      <div ref={worldRef} className="gw-world" style={{ willChange: 'transform' }}>
        {/* Terrain surface */}
        <div style={{ position: 'absolute', left: -tw / 2, top: -th / 2 }}>
          <Terrain config={terrain} />
          <CityEnvironment />
          <ValleyEnvironment />
          <PlainsEnvironment />
          <HillsEnvironment />
          <MountainEnvironment />
          <SwampEnvironment />
          <WorldObjects
            objects={worldObjects}
            nearby={proximity.nearby}
            active={proximity.active}
            onClose={closePanel}
            offsetX={tw / 2}
            offsetY={th / 2}
          />
        </div>

        {/* Car */}
        <div ref={carElRef} className="gw-car-anchor" style={{ willChange: 'transform' }}>
          <GameCar drifting={drifting} />
        </div>
      </div>

      {/* ── Parallax foreground layer (dust / particles) ── */}
      <ParallaxFg ref={fgRef} worldW={tw} worldH={th} />

      {/* ── HUD ── */}
      <div className="gw-hud">
        <div className="gw-hud__speed">
          <span className="gw-hud__value">{kmh}</span>
          <span className="gw-hud__unit">km/h</span>
        </div>
        {drifting && <span className="gw-hud__drift">DRIFT</span>}
      </div>

      <div className="gw-hud__controls">
        <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Move
        &nbsp;·&nbsp;<kbd>Space</kbd> Brake
        &nbsp;·&nbsp;<kbd>E</kbd> Interact
      </div>

      {/* Transition overlay + env picker */}
      <TerrainTransition />
    </div>
  )
}
