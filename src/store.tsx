import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { loadState, saveState } from './lib/storage'
import type { AppState } from './types'

interface Store {
  state: AppState
  setState: (updater: (prev: AppState) => AppState) => void
}

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setRaw] = useState<AppState>(() => loadState())

  useEffect(() => {
    saveState(state)
    document.documentElement.dataset.theme = state.theme
    const themeColor = state.theme === 'light' ? '#f3eadf' : '#2b2420'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColor)
  }, [state])

  const value = useMemo<Store>(
    () => ({
      state,
      setState: (updater) => setRaw(updater),
    }),
    [state],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): Store {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('Store missing')
  return ctx
}
