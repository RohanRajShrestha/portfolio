import { memo } from 'react'
import type { PlainsLandmark } from '../../engine/plains'

interface Props {
  landmarks: PlainsLandmark[]
  offsetX: number
  offsetY: number
  time: number
}

/** CSS-drawn landmarks: windmills, silos, hay, fences, signposts */
function PlainsLandmarks({ landmarks, offsetX, offsetY, time }: Props) {
  return (
    <div className="pl-landmarks-layer">
      {landmarks.map(lm => {
        const left = lm.position.x + offsetX
        const top = lm.position.y + offsetY
        const s = lm.scale

        return (
          <div
            key={lm.id}
            className="pl-landmark"
            style={{
              left,
              top,
              transform: `translate(-50%,-100%) scale(${s})`,
            }}
          >
            {lm.kind === 'windmill' && <Windmill time={time} id={lm.id} />}
            {lm.kind === 'silo' && <Silo />}
            {lm.kind === 'hay-bale' && <HayBale />}
            {lm.kind === 'signpost' && <Signpost />}
            {lm.kind === 'fence-row' && <FenceRow />}
          </div>
        )
      })}
    </div>
  )
}

/* ── Sub pieces ── */

function Windmill({ time, id }: { time: number; id: number }) {
  const spinDur = 3 + (id % 3) * 1.5
  return (
    <div className="pl-windmill">
      <div className="pl-windmill__tower" />
      <div className="pl-windmill__hub" />
      <div
        className="pl-windmill__blades"
        style={{ ['--pl-spin-dur' as string]: `${spinDur}s` }}
      >
        <div className="pl-windmill__blade" />
        <div className="pl-windmill__blade" />
        <div className="pl-windmill__blade" />
        <div className="pl-windmill__blade" />
      </div>
    </div>
  )
}

function Silo() {
  return (
    <div className="pl-silo">
      <div className="pl-silo__roof" />
      <div className="pl-silo__body" />
    </div>
  )
}

function HayBale() {
  return <div className="pl-hay-bale" />
}

function Signpost() {
  return (
    <div className="pl-signpost">
      <div className="pl-signpost__sign" />
      <div className="pl-signpost__pole" />
    </div>
  )
}

function FenceRow() {
  return (
    <div className="pl-fence-row" style={{ position: 'relative', width: 120 }}>
      <div className="pl-fence-rail pl-fence-rail--top" />
      <div className="pl-fence-rail pl-fence-rail--mid" />
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="pl-fence-post" />
      ))}
    </div>
  )
}

export default memo(PlainsLandmarks)
