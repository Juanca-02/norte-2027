import type { AgendaItem, AppState, Habit, Priority, Purpose, WeightLog } from '../types'
import { todayKey } from './dates'
import { mergeCerts } from './certs'
import { defaultQuests, personalState, WHEEL_AREAS } from './profile'
import { inferTrack, syncPurposeProgress } from './purposes'

export { WHEEL_AREAS }
export { personalHabits as defaultHabits } from './profile'

const KEY = 'norte-2027-v1'

export function emptyState(): AppState {
  return personalState()
}

function normalizeHabit(habit: Habit): Habit {
  return {
    ...habit,
    minAction: habit.minAction || 'Versión corta: 5 minutos',
    weeklyTarget: habit.weeklyTarget || 5,
    area: habit.area || 'personal',
    allowMin: habit.allowMin ?? habit.id !== 'h-gym',
    logs: habit.logs ?? [],
    minLogs: habit.minLogs ?? [],
  }
}

function normalizeWeight(log: WeightLog & { kg?: number }): WeightLog {
  if (typeof log.lb === 'number') return { id: log.id, date: log.date, lb: log.lb }
  if (typeof log.kg === 'number') return { id: log.id, date: log.date, lb: Math.round(log.kg * 2.20462 * 10) / 10 }
  return { id: log.id, date: log.date, lb: 0 }
}

export function hydrate(state: AppState, day = todayKey()): AppState {
  const next: AppState = {
    ...state,
    habits: state.habits.map(normalizeHabit),
    lists: state.lists.some((list) => list.id === 'leftovers')
      ? state.lists
      : [...state.lists, { id: 'leftovers', name: 'Lo que no se completó', items: [] }],
  }

  if (!next.ritualByDate[day]) {
    next.ritualByDate = {
      ...next.ritualByDate,
      [day]: { firstStep: 'Tomar agua y abrir la primera misión', closed: false, note: '' },
    }
  }

  next.routine = []
  next.activeCertByBrand = next.activeCertByBrand ?? {}
  next.customDoors = next.customDoors ?? []
  next.seenRank = next.seenRank || 'E'
  next.notificationsOn = next.notificationsOn ?? false
  next.wheel = {
    ...Object.fromEntries(WHEEL_AREAS.map((area) => [area, 5])),
    ...(next.wheel ?? {}),
  }
  next.purposes = next.purposes.map((purpose) => ({ ...purpose, track: inferTrack(purpose) }))
  const leftover = next.agenda.filter((item) => !item.routine && !item.id.startsWith('rt-'))
  for (const item of leftover) {
    const current = next.prioritiesByDate[item.date] ?? []
    if (current.some((row) => row.id === item.id || (row.title === item.title && row.time === item.time))) continue
    next.prioritiesByDate = {
      ...next.prioritiesByDate,
      [item.date]: [...current, { id: item.id, title: item.title, done: item.done, time: item.time, area: item.area }],
    }
  }
  next.agenda = []
  next.prioritiesByDate = Object.fromEntries(
    Object.entries(next.prioritiesByDate).map(([key, items]) => [
      key,
      items.filter((item) => item.title !== 'Gimnasio 17:30'),
    ]),
  )
  if (!next.prioritiesByDate[day]) {
    next.prioritiesByDate = { ...next.prioritiesByDate, [day]: defaultQuests(day) }
  }
  next.purposes = syncPurposeProgress(next)
  return next
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return hydrate(personalState())
    const parsed = JSON.parse(raw) as Partial<AppState> & { version?: number; weights?: Array<WeightLog & { kg?: number }> }
    if ((parsed.version ?? 1) < 4 || !parsed.profileReady) {
      return hydrate(personalState())
    }
    const base = personalState()
    const next: AppState = {
      ...base,
      ...parsed,
      version: 4,
      profileReady: true,
      habits: (parsed.habits ?? base.habits).map((habit) => normalizeHabit(habit as Habit)),
      prioritiesByDate: Object.fromEntries(
        Object.entries(parsed.prioritiesByDate ?? {}).map(([day, items]) => [
          day,
          (items as Priority[]).map((item) => ({ ...item, area: item.area || 'personal' })),
        ]),
      ),
      agenda: ((parsed.agenda ?? []) as AgendaItem[]).map((item) => ({ ...item, area: item.area || 'personal' })),
      energyByDate: parsed.energyByDate ?? {},
      ritualByDate: parsed.ritualByDate ?? {},
      waterByDate: parsed.waterByDate ?? {},
      skippedRoutine: parsed.skippedRoutine ?? [],
      routine: [],
      activeCertByBrand: parsed.activeCertByBrand ?? {},
      customDoors: parsed.customDoors ?? [],
      seenRank: parsed.seenRank ?? 'E',
      certs: mergeCerts(parsed.certs),
      debts: parsed.debts ?? [],
      workouts: parsed.workouts ?? [],
      weights: (parsed.weights ?? base.weights).map((log) => normalizeWeight(log)),
      savings: parsed.savings ?? 0,
      savingsGoal: parsed.savingsGoal ?? 0,
      waterGoal: parsed.waterGoal ?? 8,
      startWeightLb: parsed.startWeightLb ?? 190,
      targetWeightLb: parsed.targetWeightLb ?? 145,
      wakeTime: parsed.wakeTime ?? '04:30',
      sleepTarget: parsed.sleepTarget ?? '22:00',
      bedtimePrep: parsed.bedtimePrep ?? '21:30',
      seenLevel: parsed.seenLevel ?? 1,
      theme: parsed.theme ?? 'dark',
      notificationsOn: parsed.notificationsOn ?? false,
      wheel: {
        ...Object.fromEntries(WHEEL_AREAS.map((area) => [area, 5])),
        ...(parsed.wheel ?? {}),
      },
      gymWeeklyGoal: parsed.gymWeeklyGoal ?? 5,
      purposes: (parsed.purposes ?? base.purposes).map((purpose) => ({
        ...purpose,
        track: inferTrack(purpose as Purpose),
      })),
    }
    return hydrate(next)
  } catch {
    return hydrate(personalState())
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
