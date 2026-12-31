import type { AppState, Purpose, PurposeTrack } from '../types'
import { RANK_LADDER, type RankBreakdown, type RankId } from './game'
import { latestWeight } from './logic'

export const PURPOSE_TRACKS: { id: PurposeTrack; label: string }[] = [
  { id: 'cuerpo', label: 'Cuerpo' },
  { id: 'dinero', label: 'Dinero' },
  { id: 'negocio', label: 'Negocio' },
  { id: 'certs', label: 'Certificaciones' },
  { id: 'trabajo', label: 'Trabajo' },
  { id: 'universidad', label: 'Universidad' },
  { id: 'personal', label: 'Personal' },
]

export const PURPOSE_LADDER = [
  { id: 'E', min: 0 },
  { id: 'D', min: 10 },
  { id: 'C', min: 28 },
  { id: 'B', min: 55 },
  { id: 'A', min: 90 },
  { id: 'S', min: 140 },
] as const

export function inferTrack(purpose: Purpose): PurposeTrack {
  if (purpose.track) return purpose.track
  if (purpose.id === 'p-body') return 'cuerpo'
  if (purpose.id === 'p-money') return 'dinero'
  if (purpose.id === 'p-labsta') return 'negocio'
  if (purpose.id === 'p-certs') return 'certs'
  return 'personal'
}

function doneMissions(state: AppState) {
  return Object.values(state.prioritiesByDate).flat().filter((item) => item.done)
}

function climbFromScore(score: number, activities: number, missions: number, extras: number): RankBreakdown {
  const currentRank = [...PURPOSE_LADDER].reverse().find((item) => score >= item.min) ?? PURPOSE_LADDER[0]
  const nextRank = PURPOSE_LADDER.find((item) => item.min > currentRank.min) ?? null
  const span = nextRank ? nextRank.min - currentRank.min : 1
  const gained = score - currentRank.min
  return {
    activities,
    missions,
    extras,
    score,
    rank: currentRank.id as RankId,
    title: RANK_LADDER.find((item) => item.id === currentRank.id)?.title ?? 'Despertar',
    next: (nextRank?.id as RankId | undefined) ?? null,
    current: nextRank ? gained : span,
    needed: span,
    pct: nextRank ? Math.min(100, Math.round((gained / span) * 100)) : 100,
    remain: nextRank ? Math.max(0, nextRank.min - score) : 0,
  }
}

export function purposeBreakdown(state: AppState, purpose: Purpose): RankBreakdown {
  const track = inferTrack(purpose)
  const missionsDone = doneMissions(state)
  let activities = 0
  let missions = 0
  let extras = 0

  if (track === 'cuerpo') {
    const gym = state.habits.find((habit) => habit.id === 'h-gym')
    const water = state.habits.find((habit) => habit.id === 'h-water')
    const light = state.habits.find((habit) => habit.id === 'h-light')
    activities =
      (gym?.logs.length ?? 0) * 2 +
      (water?.logs.length ?? 0) +
      (water?.minLogs?.length ?? 0) +
      (light?.logs.length ?? 0) +
      (light?.minLogs?.length ?? 0) +
      state.workouts.length * 3 +
      state.moves.filter((item) => item.minutes > 0).length +
      Math.max(0, state.weights.length - 1) * 2
    missions = missionsDone.filter((item) => item.area === 'gimnasio').length * 2
    const current = latestWeight(state) ?? state.startWeightLb
    const span = Math.max(1, state.startWeightLb - state.targetWeightLb)
    extras = Math.max(0, Math.round(((state.startWeightLb - current) / span) * 40))
  } else if (track === 'dinero') {
    activities = state.money.length
    missions = missionsDone.filter((item) => /ahorr|deuda|pago|dinero/i.test(item.title)).length * 2
    extras =
      (state.savings > 0 ? 4 : 0) +
      (state.savingsGoal > 0 ? Math.round((state.savings / state.savingsGoal) * 40) : 0) +
      state.debts.filter((debt) => debt.remaining <= 0).length * 10
  } else if (track === 'negocio') {
    missions = missionsDone.filter((item) => item.area === 'extra').length * 2
    extras = (state.customDoors ?? []).flatMap((door) => door.steps).filter((step) => step.done).length * 4
    activities = state.habits.filter((habit) => habit.area === 'extra').reduce((sum, habit) => sum + habit.logs.length * 2, 0)
  } else if (track === 'certs') {
    const study = state.habits.find((habit) => habit.id === 'h-study')
    activities = (study?.logs.length ?? 0) * 2 + (study?.minLogs?.length ?? 0)
    missions = missionsDone.filter((item) => item.area === 'universidad').length * 2
    extras = state.certs.filter((cert) => cert.earned).length * 8
  } else {
    const area = track === 'trabajo' || track === 'universidad' || track === 'personal' ? track : 'personal'
    activities = state.habits.filter((habit) => habit.area === area).reduce((sum, habit) => sum + habit.logs.length * 2 + (habit.minLogs ?? []).length, 0)
    missions = missionsDone.filter((item) => item.area === area).length * 2
    extras = Object.values(state.ritualByDate).filter((ritual) => ritual.closed).length
  }

  return climbFromScore(activities + missions + extras, activities, missions, extras)
}

export function purposeHint(track: PurposeTrack): string {
  if (track === 'cuerpo') return 'Sube con gym, agua, peso y movimiento.'
  if (track === 'dinero') return 'Sube con movimientos de dinero, ahorro y deudas.'
  if (track === 'negocio') return 'Sube con misiones extra y pasos de portales propios.'
  if (track === 'certs') return 'Sube con estudio, universidad y certificaciones terminadas.'
  if (track === 'trabajo') return 'Sube con hábitos y misiones de trabajo.'
  if (track === 'universidad') return 'Sube con hábitos y misiones de universidad.'
  return 'Sube con hábitos, misiones personales y el cierre del día.'
}

export function syncPurposeProgress(state: AppState): Purpose[] {
  return state.purposes.map((purpose) => {
    const climb = purposeBreakdown(state, purpose)
    const progress = climb.rank === 'S' ? 100 : Math.round((PURPOSE_LADDER.findIndex((item) => item.id === climb.rank) / 5) * 100)
    return { ...purpose, track: inferTrack(purpose), progress, done: climb.rank === 'S' }
  })
}
