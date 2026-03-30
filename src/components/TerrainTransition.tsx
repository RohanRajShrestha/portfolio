import { memo } from 'react'
import { useTerrain } from '../engine/TerrainContext'
import type { TerrainType } from '../engine/terrain'
import { TERRAIN_PRESETS } from '../engine/terrain'
import './TerrainTransition.css'

/* ═══════════════════════════════
   Terrain Transition Overlay
   ═══════════════════════════════
   - Fade overlay during env switches
   - Env picker HUD
   ═══════════════════════════════ */

const TERRAIN_ORDER: TerrainType[] = ['city', 'mountain', 'valley', 'plains', 'swamp', 'hills']

const TerrainTransition = memo(function TerrainTransition() {
  const { terrain, prevTerrain, phase, progress, transitioning, switchTerrain } = useTerrain()

  /* Fade opacity curve */
  let overlayOpacity = 0
  if (phase === 'fade-out') {
    overlayOpacity = progress                   // 0 → 1
  } else if (phase === 'swap') {
    overlayOpacity = 1                          // fully black during swap frame
  } else if (phase === 'fade-in') {
    overlayOpacity = 1 - progress               // 1 → 0
  }

  return (
    <>
      {/* Transition overlay */}
      {transitioning && (
        <div
          className="tt-overlay"
          style={{ opacity: overlayOpacity }}
        >
          {phase === 'swap' && (
            <div className="tt-label">
              <span className="tt-label__icon">
                {TERRAIN_PRESETS[terrain.type] === prevTerrain
                  ? terrain.type
                  : terrain.type}
              </span>
              <span className="tt-label__text">{terrain.label}</span>
            </div>
          )}
        </div>
      )}

      {/* Env picker — bottom-left */}
      <div className="tt-picker">
        {TERRAIN_ORDER.map(type => {
          const cfg = TERRAIN_PRESETS[type]
          const active = terrain.type === type
          return (
            <button
              key={type}
              className={`tt-picker__btn ${active ? 'tt-picker__btn--active' : ''}`}
              style={{
                '--tt-accent': cfg.palette.accent,
                '--tt-ground': cfg.palette.ground,
              } as React.CSSProperties}
              onClick={() => switchTerrain(type)}
              disabled={transitioning}
              title={cfg.label}
            >
              <span className="tt-picker__swatch" />
              <span className="tt-picker__name">{cfg.label}</span>
            </button>
          )
        })}
      </div>
    </>
  )
})

export default TerrainTransition
