import { memo, useState, useCallback } from 'react'
import type { ValleyHouse } from '../../engine/valley'

/* ═══════════════════════════════
   ValleyHouses — portfolio sections
   ═══════════════════════════════
   Each house is interactive: click to
   expand a mini info panel.
   ═══════════════════════════════ */

interface Props {
  houses: ValleyHouse[]
  offsetX: number
  offsetY: number
}

const ValleyHouses = memo(function ValleyHouses({ houses, offsetX, offsetY }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null)

  const toggle = useCallback((id: string) => {
    setActiveId(prev => (prev === id ? null : id))
  }, [])

  return (
    <div className="vl-houses-layer">
      {houses.map(h => {
        const expanded = activeId === h.id
        return (
          <div
            key={h.id}
            className={`vl-house ${expanded ? 'vl-house--active' : ''}`}
            style={{
              left: h.position.x + offsetX - h.size.x / 2,
              top: h.position.y + offsetY - h.size.y / 2,
              width: h.size.x,
              height: h.size.y,
              '--vh-roof': h.roofColor,
              '--vh-wall': h.wallColor,
            } as React.CSSProperties}
            onClick={() => toggle(h.id)}
          >
            {/* Garden/fence */}
            {h.garden && <div className="vl-house__garden" />}

            {/* Walls */}
            <div className="vl-house__walls">
              {/* Windows */}
              <div className="vl-house__win-row">
                {Array.from({ length: h.windows }).map((_, i) => (
                  <div key={i} className="vl-house__win">
                    <div className="vl-house__win-pane" />
                  </div>
                ))}
              </div>
              {/* Door */}
              <div className="vl-house__door">
                <div className="vl-house__doorknob" />
              </div>
            </div>

            {/* Roof */}
            <div className="vl-house__roof" />

            {/* Chimney */}
            {h.chimney && (
              <div className="vl-house__chimney">
                <div className="vl-house__smoke" />
              </div>
            )}

            {/* Label */}
            <div className="vl-house__label">
              <span className="vl-house__label-text">{h.label}</span>
            </div>

            {/* Shadow */}
            <div className="vl-house__shadow" />

            {/* Expanded info panel */}
            {expanded && (
              <div className="vl-house__panel">
                <div className="vl-house__panel-arrow" />
                <span className="vl-house__panel-title">{h.label}</span>
                <span className="vl-house__panel-hint">
                  Section: {h.section}
                </span>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
})

export default ValleyHouses
