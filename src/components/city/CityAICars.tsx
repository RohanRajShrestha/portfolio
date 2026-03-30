import { memo } from 'react'
import type { AICar } from '../../engine/city'
import { dirToAngleDeg } from '../../engine/city'

/* ═══════════════════════════════
   CityAICars — traffic vehicles
   ═══════════════════════════════ */

interface CityAICarsProps {
  cars: AICar[]
  offsetX: number
  offsetY: number
}

const CityAICars = memo(function CityAICars({ cars, offsetX, offsetY }: CityAICarsProps) {
  return (
    <div className="city-ai-layer">
      {cars.map(car => (
        <div
          key={car.id}
          className={`city-ai ${car.stopped ? 'city-ai--stopped' : ''}`}
          style={{
            left: car.position.x + offsetX,
            top: car.position.y + offsetY,
            transform: `translate(-50%, -50%) rotate(${dirToAngleDeg(car.direction)}deg)`,
            '--ai-hue': car.hue,
          } as React.CSSProperties}
        >
          <div className="city-ai__body">
            <div className="city-ai__cabin" />
            <div className="city-ai__hl city-ai__hl--l" />
            <div className="city-ai__hl city-ai__hl--r" />
            {car.stopped && (
              <>
                <div className="city-ai__brake city-ai__brake--l" />
                <div className="city-ai__brake city-ai__brake--r" />
              </>
            )}
          </div>
          <div className="city-ai__wheel city-ai__wheel--fl" />
          <div className="city-ai__wheel city-ai__wheel--fr" />
          <div className="city-ai__wheel city-ai__wheel--bl" />
          <div className="city-ai__wheel city-ai__wheel--br" />
        </div>
      ))}
    </div>
  )
})

export default CityAICars
