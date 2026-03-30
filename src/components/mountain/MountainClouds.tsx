import { memo } from 'react'
import type { MountainCloud } from '../../engine/mountain'

interface Props {
  clouds: MountainCloud[]
  offsetX: number
  offsetY: number
}

/** Drifting semi-transparent cloud blobs */
function MountainClouds({ clouds, offsetX, offsetY }: Props) {
  return (
    <div className="mt-clouds-layer">
      {clouds.map(c => (
        <div
          key={c.id}
          className="mt-cloud"
          style={{
            left: c.position.x + offsetX - c.width / 2,
            top: c.position.y + offsetY - c.height / 2,
            width: c.width,
            height: c.height,
            ['--mt-cloud-opacity' as string]: c.opacity,
          }}
        />
      ))}
    </div>
  )
}

export default memo(MountainClouds)
