import { memo } from 'react'
import type { HillProp } from '../../engine/hills'

interface Props {
  props: HillProp[]
  offsetX: number
  offsetY: number
}

/** CSS-drawn scattered props: trees, rocks, bushes, wildflowers */
function HillsProps({ props, offsetX, offsetY }: Props) {
  // Deterministic bloom color
  const bloomColors = ['#e86090', '#d050d0', '#6070e8', '#e8a040', '#e0e050']

  return (
    <div className="hl-props-layer">
      {props.map(p => {
        const left = p.position.x + offsetX
        const top = p.position.y + offsetY

        return (
          <div
            key={p.id}
            className="hl-prop"
            style={{
              left,
              top,
              transform: `translate(-50%,-100%) scale(${p.scale})`,
            }}
          >
            {p.kind === 'tree-pine' && <Pine />}
            {p.kind === 'tree-oak' && <Oak />}
            {p.kind === 'rock-sm' && <div className="hl-rock-sm" />}
            {p.kind === 'rock-lg' && <div className="hl-rock-lg" />}
            {p.kind === 'bush' && <div className="hl-bush" />}
            {p.kind === 'wildflower' && (
              <Wildflower color={bloomColors[p.id % bloomColors.length]} />
            )}
          </div>
        )
      })}
    </div>
  )
}

function Pine() {
  return (
    <div className="hl-pine">
      <div className="hl-pine__crown" />
      <div className="hl-pine__trunk" />
    </div>
  )
}

function Oak() {
  return (
    <div className="hl-oak">
      <div className="hl-oak__crown" />
      <div className="hl-oak__trunk" />
    </div>
  )
}

function Wildflower({ color }: { color: string }) {
  return (
    <div className="hl-wildflower">
      <div className="hl-wildflower__bloom" style={{ background: color }} />
      <div className="hl-wildflower__stem" />
    </div>
  )
}

export default memo(HillsProps)
