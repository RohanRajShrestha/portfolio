import { useRef, useEffect } from 'react'
import type { InputState } from './types'

const GAME_KEYS = new Set([
  'arrowup', 'arrowdown', 'arrowleft', 'arrowright',
  'w', 'a', 's', 'd', ' ',
])

function createInputState(): InputState {
  return {
    forward: false,
    backward: false,
    left: false,
    right: false,
    brake: false,
    keys: new Set(),
  }
}

/**
 * Tracks keyboard input for game controls.
 * Returns a ref (mutated in-place each event) so the game loop
 * always reads the freshest state without triggering React renders.
 */
export function useInput() {
  const state = useRef(createInputState())

  useEffect(() => {
    const sync = () => {
      const k = state.current.keys
      state.current.forward  = k.has('arrowup')    || k.has('w')
      state.current.backward = k.has('arrowdown')  || k.has('s')
      state.current.left     = k.has('arrowleft')  || k.has('a')
      state.current.right    = k.has('arrowright') || k.has('d')
      state.current.brake    = k.has(' ')
    }

    const onDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase()
      if (GAME_KEYS.has(key)) e.preventDefault()
      state.current.keys.add(key)
      sync()
    }

    const onUp = (e: KeyboardEvent) => {
      state.current.keys.delete(e.key.toLowerCase())
      sync()
    }

    const onBlur = () => {
      state.current.keys.clear()
      sync()
    }

    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    window.addEventListener('blur', onBlur)

    return () => {
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
      window.removeEventListener('blur', onBlur)
    }
  }, [])

  return state
}
