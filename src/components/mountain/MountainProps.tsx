import { memo } from 'react'
import type { MountainProp } from '../../engine/mountain'
import { parallaxScale } from '../../engine/mountain'

interface Props {
  props: MountainProp[]
  offsetX: number
  offsetY: number
}

/**
 * CSS-drawn mountain props with parallax scaling —
 * items at higher elevation appear larger (closer to viewer).
 */
function MountainProps({ props, offsetX, offsetY }: Props) {
  return (
    <div className="mt-props-layer">
      {props.map(p => {
        const left = p.position.x + offsetX
        const top = p.position.y + offsetY
        const pScale = parallaxScale(p.elevation) * p.scale

        return (
          <div
            key={p.id}
            className="mt-prop"
            style={{
              left,
              top,
              transform: `translate(-50%, -100%) scale(${pScale})`,
              zIndex: Math.round(p.elevation * 10),
            }}
          >
            {p.kind === 'pine' && <Pine />}
            {p.kind === 'pine-cluster' && <PineCluster />}
            {p.kind === 'boulder' && <div className="mt-boulder" />}
            {p.kind === 'cliff-face' && <CliffFace />}
            {p.kind === 'cabin' && <Cabin />}
            {p.kind === 'flag' && <Flag />}
          </div>
        )
      })}
    </div>
  )
}

/* ── Sub-pieces ── */

function Pine() {
  return (
    <div className="mt-pine">
      <div className="mt-pine__crown-3" />
      <div className="mt-pine__crown-2" />
      <div className="mt-pine__crown-1" />
      <div className="mt-pine__trunk" />
    </div>
  )
}

function PineCluster() {
  return (
    <div className="mt-pine-cluster">
      <div style={{ position: 'absolute', left: 0, bottom: 0, transform: 'scale(0.8)' }}>
        <Pine />
      </div>
      <div style={{ position: 'absolute', left: 11, bottom: 2, transform: 'scale(1)' }}>
        <Pine />
      </div>
      <div style={{ position: 'absolute', left: 22, bottom: 0, transform: 'scale(0.85)' }}>
        <Pine />
      </div>
    </div>
  )
}

function CliffFace() {
  return <div className="mt-cliff" />
}

function Cabin() {
  return (
    <div className="mt-cabin">
      <div className="mt-cabin__chimney" />
      <div className="mt-cabin__roof" />
      <div className="mt-cabin__body">
        <div className="mt-cabin__window mt-cabin__window--l" />
        <div className="mt-cabin__window mt-cabin__window--r" />
        <div className="mt-cabin__door" />
      </div>
    </div>
  )
}

function Flag() {
  return (
    <div className="mt-flag">
      <div className="mt-flag__banner" />
      <div className="mt-flag__pole" />
    </div>
  )
}

export default memo(MountainProps)
