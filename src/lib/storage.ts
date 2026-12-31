import type { AppState } from '../types'

const KEY = 'norte-2027-v1'

export const WHEEL_AREAS = [
  'Salud',
  'Trabajo',
  'Dinero',
  'Familia',
  'Mente',
  'Descanso',
  'Crecimiento',
  'Entorno',
] as const

export function emptyState(): AppState {
  return {
    version: 2,
    onboarded: false,
    name: '',
    year: 2027,
    monthlyBudget: 0,
    purposes: [],
    habits: [],
    prioritiesByDate: {},
    agenda: [],
    money: [],
    lists: [
      { id: 'compras', name: 'Compras', items: [] },
      { id: 'pendientes', name: 'Pendientes', items: [] },
    ],
    inbox: [],
    moodByDate: {},
    wheel: Object.fromEntries(WHEEL_AREAS.map((area) => [area, 5])),
    vision: [],
    visionPhotos: [],
    meals: [],
    weights: [],
    moves: [],
    theme: 'light',
  }
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyState()
    const parsed = JSON.parse(raw) as Partial<AppState> & { chat?: unknown }
    const next = { ...emptyState(), ...parsed, version: 2 as const }
    delete (next as { chat?: unknown }).chat
    if (parsed.version !== 2 && parsed.theme === 'dark') next.theme = 'light'
    return next
  } catch {
    return emptyState()
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(KEY, JSON.stringify(state))
}

export function exportState(state: AppState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `norte-2027-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}
