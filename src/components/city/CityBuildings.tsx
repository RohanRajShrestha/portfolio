import { memo } from 'react'
import type { CityBuilding } from '../../engine/city'

/* ═══════════════════════════════
   CityBuildings — portfolio sections
   ═══════════════════════════════ */

interface CityBuildingsProps {
  buildings: CityBuilding[]
  offsetX: number
  offsetY: number
}

const CityBuildings = memo(function CityBuildings({
  buildings,
  offsetX,
  offsetY,
}: CityBuildingsProps) {
  return (
    <div className="city-bld-layer">
      {buildings.map(bld => {
        const isSection = bld.section !== ''
        return (
          <div
            key={bld.id}
            className={`city-bld ${isSection ? 'city-bld--section' : 'city-bld--filler'}`}
            style={{
              left: bld.position.x + offsetX,
              top: bld.position.y + offsetY,
              width: bld.size.x,
              height: bld.size.y,
              '--bld-color': bld.color,
              '--bld-floors': bld.floors,
            } as React.CSSProperties}
          >
            {/* Roof accent */}
            <div className="city-bld__roof" />

            {/* Window grid */}
            <div className="city-bld__windows">
              {Array.from({ length: bld.floors * 3 }).map((_, i) => (
                <div
                  key={i}
                  className="city-bld__win"
                  style={{
                    opacity: 0.15 + (((i * 7) % 10) / 10) * 0.45,
                  }}
                />
              ))}
            </div>

            {/* Door */}
            <div className="city-bld__door" />

            {/* Section label */}
            {isSection && (
              <div className="city-bld__label">
                <span className="city-bld__label-text">{bld.label}</span>
              </div>
            )}

            {/* Shadow */}
            <div className="city-bld__shadow" />
          </div>
        )
      })}
    </div>
  )
})

export default CityBuildings
