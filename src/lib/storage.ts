import type { AppState, Habit, Priority, AgendaItem } from '../types'
import { uid } from './dates'

const KEY = 'norte-2027-v1'

export const WHEEL_AREAS = [
  'Salud',
  'Trabajo',
  'Universidad',
  'Dinero',
  'Familia',
  'Mente',
  'Descanso',
  'Crecimiento',
] as const

export function defaultHabits(): Habit[] {
  return [
    {
      id: uid(),
      name: 'Gimnasio o entrenamiento',
      minAction: '15 minutos de movimiento en casa',
      weeklyTarget: 3,
      area: 'gimnasio',
      nonNegotiable: true,
      logs: [],
      minLogs: [],
    },
    {
      id: uid(),
      name: 'Comer con calma, sin saltarme comidas',
      minAction: 'Hacer al menos una comida completa',
      weeklyTarget: 7,
      area: 'personal',
      nonNegotiable: true,
      logs: [],
      minLogs: [],
    },
    {
      id: uid(),
      name: 'Cerrar el día',
      minAction: 'Anotar el primer paso de mañana',
      weeklyTarget: 6,
      area: 'personal',
      nonNegotiable: true,
      logs: [],
      minLogs: [],
    },
    {
      id: uid(),
      name: 'Dormir a una hora fija',
      minAction: 'Apagar pantallas 20 minutos antes',
      weeklyTarget: 5,
      area: 'personal',
      nonNegotiable: false,
      logs: [],
      minLogs: [],
    },
  ]
}

export function emptyState(): AppState {
  return {
    version: 3,
    onboarded: false,
    name: '',
    year: 2027,
    monthlyBudget: 0,
    gymWeeklyGoal: 3,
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
    energyByDate: {},
    ritualByDate: {},
    wheel: Object.fromEntries(WHEEL_AREAS.map((area) => [area, 5])),
    vision: [],
    visionPhotos: [],
    meals: [],
    weights: [],
    moves: [],
    theme: 'light',
  }
}

function normalizeHabit(habit: Habit): Habit {
  return {
    ...habit,
    minAction: habit.minAction || 'Versión corta: 5 minutos',
    weeklyTarget: habit.weeklyTarget || 5,
    area: habit.area || 'personal',
    logs: habit.logs ?? [],
    minLogs: habit.minLogs ?? [],
  }
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyState()
    const parsed = JSON.parse(raw) as Partial<AppState> & { chat?: unknown }
    const next: AppState = {
      ...emptyState(),
      ...parsed,
      version: 3,
      habits: (parsed.habits ?? []).map((habit) => normalizeHabit(habit as Habit)),
      prioritiesByDate: Object.fromEntries(
        Object.entries(parsed.prioritiesByDate ?? {}).map(([day, items]) => [
          day,
          (items as Priority[]).map((item) => ({ ...item, area: item.area || 'personal' })),
        ]),
      ),
      agenda: ((parsed.agenda ?? []) as AgendaItem[]).map((item) => ({ ...item, area: item.area || 'personal' })),
      energyByDate: parsed.energyByDate ?? {},
      ritualByDate: parsed.ritualByDate ?? {},
      gymWeeklyGoal: parsed.gymWeeklyGoal ?? 3,
    }
    if (parsed.version !== 3 && parsed.theme === 'dark') next.theme = parsed.theme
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
