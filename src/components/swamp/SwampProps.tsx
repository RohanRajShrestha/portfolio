import { memo } from 'react'
import type { SwampProp } from '../../engine/swamp'

interface Props {
  props: SwampProp[]
  offsetX: number
  offsetY: number
  time: number
}

/** CSS-drawn swamp props: dead trees, stumps, cattails, mushrooms, etc. */
function SwampProps({ props, offsetX, offsetY, time }: Props) {
  return (
    <div className="sw-props-layer">
      {props.map(p => {
        const left = p.position.x + offsetX
        const top = p.position.y + offsetY

        return (
          <div
            key={p.id}
            className="sw-prop"
            style={{
              left,
              top,
              transform: `translate(-50%, -100%) scale(${p.scale})`,
            }}
          >
            {p.kind === 'dead-tree' && <DeadTree />}
            {p.kind === 'stump' && <div className="sw-stump" />}
            {p.kind === 'cattail' && <Cattail />}
            {p.kind === 'mushroom' && <Mushroom />}
            {p.kind === 'moss-rock' && <div className="sw-moss-rock" />}
            {p.kind === 'vine-hang' && <Vine />}
            {p.kind === 'lily-pad' && <div className="sw-lily-pad" />}
          </div>
        )
      })}
    </div>
  )
}

/* ── Sub-pieces ── */

function DeadTree() {
  return (
    <div className="sw-dead-tree">
      <div className="sw-dead-tree__branch-l" />
      <div className="sw-dead-tree__branch-r" />
      <div className="sw-dead-tree__trunk" />
    </div>
  )
}

function Cattail() {
  return (
    <div className="sw-cattail">
      <div className="sw-cattail__head" />
      <div className="sw-cattail__stem" />
      <div className="sw-cattail__leaf sw-cattail__leaf--l" />
      <div className="sw-cattail__leaf sw-cattail__leaf--r" />
    </div>
  )
}

function Mushroom() {
  return (
    <div className="sw-mushroom">
      <div className="sw-mushroom__cap" />
      <div className="sw-mushroom__stem" />
    </div>
  )
}

function Vine() {
  return (
    <div className="sw-vine">
      <div className="sw-vine__strand">
        <div className="sw-vine__leaf" style={{ top: 6, left: -2 }} />
        <div className="sw-vine__leaf" style={{ top: 12, right: -2, left: 'auto' }} />
      </div>
    </div>
  )
}

export default memo(SwampProps)
