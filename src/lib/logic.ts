import type { AppState, Habit, LifeArea, MoneyEntry } from '../types'
import { addDays, monthKey, todayKey, weekDays } from './dates'

export function money(amount: number): string {
  return new Intl.NumberFormat('es-GT', {
    style: 'currency',
    currency: 'GTQ',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function habitDone(habit: Habit, day = todayKey()): boolean {
  return habit.logs.includes(day) || (habit.minLogs ?? []).includes(day)
}

export function weekCount(habit: Habit, from = todayKey()): number {
  return weekDays(from).filter((day) => habitDone(habit, day)).length
}

export function streak(habit: Habit, from = todayKey()): number {
  let count = 0
  let cursor = habitDone(habit, from) ? from : addDays(from, -1)
  while (habitDone(habit, cursor)) {
    count += 1
    cursor = addDays(cursor, -1)
  }
  return count
}

export function missedYesterday(habit: Habit, today = todayKey()): boolean {
  const started = habit.logs.length + (habit.minLogs ?? []).length > 0
  if (!started || habitDone(habit, today)) return false
  return !habitDone(habit, addDays(today, -1))
}

export function monthMoney(entries: MoneyEntry[], key = todayKey()) {
  const month = monthKey(key)
  const monthEntries = entries.filter((entry) => entry.date.startsWith(month))
  const income = monthEntries.filter((e) => e.kind === 'in').reduce((sum, e) => sum + e.amount, 0)
  const spent = monthEntries.filter((e) => e.kind === 'out').reduce((sum, e) => sum + e.amount, 0)
  return { income, spent, left: income - spent, monthEntries }
}

export function remainingDaysInMonth(key = todayKey()): number {
  const [y, m] = key.split('-').map(Number)
  const last = new Date(y, m, 0).getDate()
  const day = Number(key.slice(8, 10))
  return Math.max(1, last - day + 1)
}

export function monthBalance(state: AppState, key = todayKey()) {
  const totals = monthMoney(state.money, key)
  const budget = state.monthlyBudget > 0 ? state.monthlyBudget : totals.income
  return {
    ...totals,
    budget,
    left: budget > 0 ? budget - totals.spent : totals.income - totals.spent,
  }
}

export function dailyAllowance(state: AppState, key = todayKey()): number | null {
  const { budget, spent } = monthBalance(state, key)
  if (budget <= 0) return null
  return Math.max(0, (budget - spent) / remainingDaysInMonth(key))
}

export function gymSessionsThisWeek(state: AppState, key = todayKey()): number {
  const days = weekDays(key)
  const fromHabits = new Set(
    state.habits.filter((habit) => habit.area === 'gimnasio').flatMap((habit) => [...habit.logs, ...(habit.minLogs ?? [])]),
  )
  const fromMoves = new Set(state.moves.filter((move) => move.minutes >= 15).map((move) => move.date))
  return days.filter((day) => fromHabits.has(day) || fromMoves.has(day)).length
}

export function areasTouchedToday(state: AppState, day = todayKey()): Record<LifeArea, boolean> {
  const touched: Record<LifeArea, boolean> = {
    trabajo: false,
    universidad: false,
    extra: false,
    gimnasio: false,
    personal: false,
  }
  for (const item of state.agenda.filter((row) => row.date === day && row.done)) touched[item.area ?? 'personal'] = true
  for (const item of state.prioritiesByDate[day] ?? []) {
    if (item.done) touched[item.area ?? 'personal'] = true
  }
  for (const habit of state.habits) {
    if (habitDone(habit, day)) touched[habit.area ?? 'personal'] = true
  }
  if (state.moves.some((move) => move.date === day && move.minutes > 0)) touched.gimnasio = true
  return touched
}

export function nextAction(state: AppState, day = todayKey()): { title: string; hint: string } {
  const ritual = state.ritualByDate[day]
  if (!ritual?.firstStep) {
    return { title: 'Elige un primer paso de 2 minutos', hint: 'Arrancar es lo más difícil. Hazlo ridículamente pequeño.' }
  }
  const openPriority = (state.prioritiesByDate[day] ?? []).find((item) => !item.done)
  if (openPriority) {
    return { title: openPriority.title, hint: 'Una sola cosa. Cuando termines, vuelves aquí.' }
  }
  const energy = state.energyByDate[day]
  const openHabit = state.habits.find((habit) => habit.nonNegotiable && !habitDone(habit, day))
  if (openHabit) {
    const useMin = energy === 'low'
    return {
      title: useMin ? openHabit.minAction || openHabit.name : openHabit.name,
      hint: useMin ? 'Hoy la energía está baja. La versión corta también cuenta.' : 'Hábito base del día.',
    }
  }
  const gym = state.habits.find((habit) => habit.area === 'gimnasio')
  if (gym && weekCount(gym, day) < (gym.weeklyTarget || state.gymWeeklyGoal) && !habitDone(gym, day)) {
    return {
      title: energy === 'low' ? gym.minAction || gym.name : gym.name,
      hint: `Gimnasio esta semana: ${weekCount(gym, day)}/${gym.weeklyTarget || state.gymWeeklyGoal}`,
    }
  }
  if (!ritual.closed && new Date().getHours() >= 19) {
    return { title: 'Cierra el día en 2 minutos', hint: 'Anota qué sí hiciste y el primer paso de mañana.' }
  }
  return { title: ritual.firstStep, hint: 'Si ya lo hiciste, marca una prioridad o descansa sin culpa.' }
}

export async function compressImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const max = 900
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('No se pudo leer la imagen')
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.72)
}
