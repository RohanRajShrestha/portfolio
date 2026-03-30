import { createContext, useContext, useState, useCallback } from 'react'
import type { ReactNode } from 'react'

export type FeatureMode = 'none' | 'car' | 'thanos'

interface FeatureModeContextType {
  mode: FeatureMode
  activate: (mode: FeatureMode) => void
  deactivate: () => void
}

const FeatureModeContext = createContext<FeatureModeContextType>({
  mode: 'none',
  activate: () => {},
  deactivate: () => {},
})

export function FeatureModeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<FeatureMode>('none')

  const activate = useCallback((newMode: FeatureMode) => {
    setMode(newMode)
  }, [])

  const deactivate = useCallback(() => {
    setMode('none')
  }, [])

  return (
    <FeatureModeContext.Provider value={{ mode, activate, deactivate }}>
      {children}
    </FeatureModeContext.Provider>
  )
}

export function useFeatureMode() {
  return useContext(FeatureModeContext)
}
