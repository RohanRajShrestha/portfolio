import { memo } from 'react'
import type { MilestoneMarker } from '../../engine/worldObjects'

interface Props {
  milestone: MilestoneMarker
}

/** Post with golden badge showing stat value */
function MilestoneMarkerEl({ milestone }: Props) {
  return (
    <div className="wo-milestone">
      <div className="wo-milestone__badge">
        <span className="wo-milestone__value">{milestone.value}</span>
        <span className="wo-milestone__stat">{milestone.stat}</span>
      </div>
      <div className="wo-milestone__post" />
    </div>
  )
}

export default memo(MilestoneMarkerEl)
