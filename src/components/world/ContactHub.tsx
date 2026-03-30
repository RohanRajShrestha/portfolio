import { memo } from 'react'
import type { ContactHub } from '../../engine/worldObjects'

interface Props {
  hub: ContactHub
}

/** Pulsing beacon hub at the center of the world */
function ContactHubEl({ hub }: Props) {
  return (
    <div className="wo-contact">
      <div className="wo-contact__beacon" />
      <div className="wo-contact__base">
        <span className="wo-contact__icon">✉</span>
      </div>
    </div>
  )
}

export default memo(ContactHubEl)
