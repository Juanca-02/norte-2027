import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { hydrate, loadState, saveState } from './lib/storage'
import type { AppState } from './types'

interface Store {
  state: AppState
  savedAt: number | null
  setState: (updater: (prev: AppState) => AppState) => void
}

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setRaw] = useState<AppState>(() => loadState())
  const [savedAt, setSavedAt] = useState<number | null>(null)

  useEffect(() => {
    saveState(state)
    setSavedAt(Date.now())
    document.documentElement.dataset.theme = state.theme
    const themeColor = state.theme === 'light' ? '#f3eadf' : '#12141a'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColor)
  }, [state])

  const value = useMemo<Store>(
    () => ({
      state,
      savedAt,
      setState: (updater) => setRaw((prev) => hydrate(updater(prev))),
    }),
    [state, savedAt],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): Store {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('Store missing')
  return ctx
}
