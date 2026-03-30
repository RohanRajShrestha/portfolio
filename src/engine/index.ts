// Types
export type { Vec2 } from './vec2'
export type { CarConfig, CarState, CameraState, InputState, Bounds, GameTime } from './types'
export type {
  TerrainType, TerrainConfig, TerrainTile, TerrainPhysics, ObstacleDef,
} from './terrain'
export type { TransitionPhase, TerrainContextValue } from './TerrainContext'

// Vec2 utilities
export { vec2 } from './vec2'

// Physics
export { DEFAULT_CAR_CONFIG, createCarState, updateCarPhysics } from './physics'

// Camera
export { createCameraState, updateCamera } from './useCamera'

// Terrain
export { TERRAIN_PRESETS, terrainWidth, terrainHeight, getElevationAt, getTerrainPhysics } from './terrain'
export { TerrainProvider, useTerrain, useTerrainPhysicsRef } from './TerrainContext'
export { applyTerrainModifiers } from './applyTerrainModifiers'

// City
export type {
  RoadSegment, Intersection, TrafficLight, CityBuilding, AICar, CityLayout,
} from './city'
export { generateCityLayout, updateTrafficLight, updateAICar, getLightForAxis } from './city'

// Valley
export type {
  RiverSegment, Bridge, ValleyHouse, FloraItem, AnimalSprite, WindParticle, ValleyLayout,
} from './valley'
export { generateValleyLayout, updateAnimal, spawnWind, updateWind, pointsToSvgPath } from './valley'

// Plains
export type { PlainsRoad, WheatField, PlainsLandmark, PlainsLayout } from './plains'
export { generatePlainsLayout } from './plains'

// Hills
export type { HillMound, HillRoad, HillProp, HillsLayout } from './hills'
export { generateHillsLayout, getHillElevation, getHillSlope } from './hills'

// Mountain
export type {
  MountainPeak, MountainRoad, MountainProp, MountainCloud, MountainLayout,
} from './mountain'
export { generateMountainLayout, getMountainElevation, parallaxScale } from './mountain'

// Swamp
export type {
  MudPatch, SwampPond, Boardwalk, FogWisp, SwampProp, SwampLayout,
} from './swamp'
export { generateSwampLayout, getMudViscosity, isOnBoardwalk, spawnFog, updateFog } from './swamp'

// Elevation physics
export { sampleGradient, applySlopeForce } from './elevationPhysics'

// World Objects
export type {
  WorldObjectKind, WorldObject, ProjectBuilding, SkillCollectible,
  MilestoneMarker, ContactHub, AnyWorldObject, ProximityResult,
} from './worldObjects'
export { findNearbyObjects, findClosestObject, generateWorldObjects } from './worldObjects'

// Hooks
export { useGameLoop } from './useGameLoop'
export { useInput } from './useInput'
