import { memo } from 'react'
import './GameCar.css'

interface GameCarProps {
  drifting?: boolean
}

/** CSS-drawn top-down car. Faces right at rotation 0. */
const GameCar = memo(function GameCar({ drifting = false }: GameCarProps) {
  return (
    <div className={`gc ${drifting ? 'gc--drift' : ''}`}>
      <div className="gc__body">
        <div className="gc__cabin" />
        <div className="gc__hood" />
        <div className="gc__hl gc__hl--l" />
        <div className="gc__hl gc__hl--r" />
        <div className="gc__tl gc__tl--l" />
        <div className="gc__tl gc__tl--r" />
      </div>
      <div className="gc__wheel gc__wheel--fl" />
      <div className="gc__wheel gc__wheel--fr" />
      <div className="gc__wheel gc__wheel--bl" />
      <div className="gc__wheel gc__wheel--br" />
    </div>
  )
})

export default GameCar
