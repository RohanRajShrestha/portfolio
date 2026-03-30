import { memo } from 'react'
import type { AnyWorldObject, ProximityResult } from '../engine/worldObjects'
import ProjectBuildingEl from './world/ProjectBuilding'
import SkillCollectibleEl from './world/SkillCollectible'
import MilestoneMarkerEl from './world/MilestoneMarker'
import ContactHubEl from './world/ContactHub'
import InteractionPanel from './world/InteractionPanel'
import './WorldObjects.css'

/* ═══════════════════════════════
   WorldObjects — renders portfolio
   items as physical world objects
   and handles interaction panels.
   ═══════════════════════════════ */

interface Props {
  objects: AnyWorldObject[]
  nearby: ProximityResult | null
  active: AnyWorldObject | null
  onClose: () => void
  offsetX: number
  offsetY: number
}

function WorldObjects({ objects, nearby, active, onClose, offsetX, offsetY }: Props) {
  return (
    <>
      {/* World-space objects layer */}
      <div className="wo-layer" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {objects.map(obj => {
          const left = obj.position.x + offsetX
          const top = obj.position.y + offsetY
          const isNearby = nearby?.object.id === obj.id
          const isActive = active?.id === obj.id

          return (
            <div
              key={obj.id}
              className={`wo-object ${isNearby ? 'wo-object--nearby' : ''} ${isActive ? 'wo-object--active' : ''}`}
              style={{
                position: 'absolute',
                left,
                top,
                transform: 'translate(-50%, -100%)',
              }}
            >
              {obj.kind === 'project' && <ProjectBuildingEl building={obj} />}
              {obj.kind === 'skill' && <SkillCollectibleEl skill={obj} />}
              {obj.kind === 'milestone' && <MilestoneMarkerEl milestone={obj} />}
              {obj.kind === 'contact' && <ContactHubEl hub={obj} />}

              {/* Proximity hint */}
              {isNearby && !isActive && (
                <div className="wo-hint">
                  <span className="wo-hint__label">{obj.label}</span>
                  <kbd className="wo-hint__key">E</kbd>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Interaction panel (viewport-fixed overlay) */}
      {active && <InteractionPanel object={active} onClose={onClose} />}
    </>
  )
}

export default memo(WorldObjects)
