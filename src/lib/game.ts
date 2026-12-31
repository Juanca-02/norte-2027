import type { AppState } from '../types'
import { todayKey, weekDays } from './dates'
import { dayProgress, gymSessionsThisWeek, habitDone, latestWeight, weekCount } from './logic'


export interface Quest {
  id: string
  title: string
  done: boolean
  xp: number
}

export interface HunterStats {
  fuerza: number
  vitalidad: number
  enfoque: number
  intelecto: number
  constancia: number
}

export function xpTotal(state: AppState): number {
  let xp = 0
  for (const habit of state.habits) {
    xp += habit.logs.length * 20
    xp += (habit.minLogs ?? []).length * 10
  }
  for (const items of Object.values(state.prioritiesByDate)) {
    xp += items.filter((item) => item.done).length * 12
  }
  xp += state.agenda.filter((item) => item.done).length * 8
  xp += Object.values(state.ritualByDate).filter((ritual) => ritual.closed).length * 15
  xp += state.weights.length * 5
  xp += state.meals.length * 3
  xp += state.workouts.length * 20
  xp += Object.values(state.waterByDate).filter((count) => count > 0).length * 6
  for (const day of Object.keys(state.prioritiesByDate)) {
    if (dayProgress(state, day).pct >= 75) xp += 40
  }
  return xp
}

export function levelFromXp(xp: number): number {
  return Math.floor(xp / 100) + 1
}

export const RANK_LADDER = [
  { id: 'E', min: 0, title: 'Despertar' },
  { id: 'D', min: 40, title: 'Iniciado' },
  { id: 'C', min: 120, title: 'Aprendiz firme' },
  { id: 'B', min: 240, title: 'Operador estable' },
  { id: 'A', min: 420, title: 'Guardián del día' },
  { id: 'S', min: 680, title: 'Cazador de constancia' },
] as const

export type RankId = (typeof RANK_LADDER)[number]['id']

export interface RankBreakdown {
  activities: number
  missions: number
  extras: number
  score: number
  rank: RankId
  title: string
  next: RankId | null
  current: number
  needed: number
  pct: number
  remain: number
}

export function rankBreakdown(state: AppState): RankBreakdown {
  const activities =
    state.habits.reduce((sum, habit) => sum + habit.logs.length * 2 + (habit.minLogs ?? []).length, 0) +
    state.workouts.length * 3 +
    state.moves.filter((item) => item.minutes > 0).length
  const doneMissions = Object.values(state.prioritiesByDate).flat().filter((item) => item.done)
  const missions = doneMissions.filter((item) => item.area !== 'extra').length * 2
  const extras =
    doneMissions.filter((item) => item.area === 'extra').length * 3 +
    state.certs.filter((cert) => cert.earned).length * 8 +
    (state.customDoors ?? []).flatMap((door) => door.steps).filter((step) => step.done).length * 4 +
    Object.values(state.ritualByDate).filter((ritual) => ritual.closed).length * 2
  const score = activities + missions + extras
  const currentRank = [...RANK_LADDER].reverse().find((item) => score >= item.min) ?? RANK_LADDER[0]
  const nextRank = RANK_LADDER.find((item) => item.min > currentRank.min) ?? null
  const span = nextRank ? nextRank.min - currentRank.min : 1
  const gained = score - currentRank.min
  return {
    activities,
    missions,
    extras,
    score,
    rank: currentRank.id,
    title: currentRank.title,
    next: nextRank?.id ?? null,
    current: nextRank ? gained : span,
    needed: span,
    pct: nextRank ? Math.min(100, Math.round((gained / span) * 100)) : 100,
    remain: nextRank ? Math.max(0, nextRank.min - score) : 0,
  }
}

export function rankFromLevel(level: number): string {
  if (level >= 50) return 'S'
  if (level >= 40) return 'A'
  if (level >= 30) return 'B'
  if (level >= 20) return 'C'
  if (level >= 10) return 'D'
  return 'E'
}

export function rankFromScore(score: number): RankId {
  return ([...RANK_LADDER].reverse().find((item) => score >= item.min) ?? RANK_LADDER[0]).id
}

export function xpIntoLevel(xp: number): { current: number; next: number } {
  return { current: xp % 100, next: 100 }
}

export function hunterStats(state: AppState, day = todayKey()): HunterStats {
  const week = weekDays(day)
  const gym = Math.min(20, gymSessionsThisWeek(state, day) * 4 + state.workouts.filter((item) => week.includes(item.date)).length * 2)
  const waterDays = week.filter((key) => (state.waterByDate[key] ?? 0) > 0).length
  const sleep = state.habits.find((habit) => habit.id === 'h-sleep')
  const sleepDays = sleep ? weekCount(sleep, day) : 0
  const workDone = week.reduce((sum, key) => {
    const items = [...(state.prioritiesByDate[key] ?? []), ...state.agenda.filter((item) => item.date === key)]
    return sum + items.filter((item) => item.done && item.area === 'trabajo').length
  }, 0)
  const study = state.habits.find((habit) => habit.id === 'h-study')
  const studyDays = study ? weekCount(study, day) : 0
  const certAvg =
    state.certs.length === 0 ? 0 : (state.certs.filter((cert) => cert.earned).length / state.certs.length) * 100
  const habitRate =
    state.habits.length === 0
      ? 0
      : state.habits.reduce((sum, habit) => sum + weekCount(habit, day) / Math.max(1, habit.weeklyTarget), 0) /
        state.habits.length

  return {
    fuerza: Math.min(20, 8 + gym),
    vitalidad: Math.min(20, 8 + waterDays + sleepDays),
    enfoque: Math.min(20, 8 + Math.min(12, workDone)),
    intelecto: Math.min(20, 8 + studyDays * 2 + Math.round(certAvg / 20)),
    constancia: Math.min(20, 8 + Math.round(habitRate * 12)),
  }
}

export function dailyQuests(state: AppState, day = todayKey()): Quest[] {
  const water = state.waterByDate[day] ?? 0
  const gymHabit = state.habits.find((habit) => habit.id === 'h-gym')
  const closeHabit = state.habits.find((habit) => habit.id === 'h-close')
  const weekday = new Date(`${day}T12:00:00`).getDay()
  const quests: Quest[] = [
    {
      id: 'q-water',
      title: `Agua ${water}/${state.waterGoal} vasos`,
      done: water >= state.waterGoal,
      xp: 20,
    },
    {
      id: 'q-close',
      title: 'Cerrar el día',
      done: Boolean(state.ritualByDate[day]?.closed) || (closeHabit ? habitDone(closeHabit, day) : false),
      xp: 15,
    },
    {
      id: 'q-day',
      title: 'Cumplir al menos el 75% del día',
      done: dayProgress(state, day).pct >= 75,
      xp: 40,
    },
  ]
  if (weekday >= 1 && weekday <= 5) {
    quests.unshift({
      id: 'q-gym',
      title: 'Gimnasio 90 minutos',
      done: gymHabit ? habitDone(gymHabit, day) : false,
      xp: 30,
    })
  } else {
    const light = state.habits.find((habit) => habit.id === 'h-light')
    quests.unshift({
      id: 'q-light',
      title: 'Movimiento ligero o descanso activo',
      done: light ? habitDone(light, day) : false,
      xp: 15,
    })
  }
  return quests
}

export function weightProgress(state: AppState): { current: number; start: number; target: number; pct: number } {
  const current = latestWeight(state) ?? state.startWeightLb
  const span = Math.max(1, state.startWeightLb - state.targetWeightLb)
  const moved = state.startWeightLb - current
  return {
    current,
    start: state.startWeightLb,
    target: state.targetWeightLb,
    pct: Math.max(0, Math.min(100, Math.round((moved / span) * 100))),
  }
}

export function titleForRank(rank: string): string {
  return RANK_LADDER.find((item) => item.id === rank)?.title ?? 'Despertar'
}

