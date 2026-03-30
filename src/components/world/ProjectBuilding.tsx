import { memo } from 'react'
import type { ProjectBuilding } from '../../engine/worldObjects'

interface Props {
  building: ProjectBuilding
}

/** CSS-drawn multi-floor project building with windows and sign */
function ProjectBuildingEl({ building }: Props) {
  const { floors, hue, title } = building

  const bodyH = floors * 18
  const bgColor = `hsl(${hue}, 40%, 35%)`
  const roofColor = `hsl(${hue}, 35%, 28%)`

  return (
    <div className="wo-building">
      <div
        className="wo-building__roof"
        style={{ background: roofColor }}
      >
        <div className="wo-building__sign">{title}</div>
      </div>
      <div
        className="wo-building__body"
        style={{ height: bodyH, background: bgColor }}
      >
        {Array.from({ length: floors }).map((_, f) => (
          <div key={f} className="wo-building__floor">
            <div className="wo-building__window" />
            <div className="wo-building__window" />
            <div className="wo-building__window" />
          </div>
        ))}
      </div>
    </div>
  )
}

export default memo(ProjectBuildingEl)
