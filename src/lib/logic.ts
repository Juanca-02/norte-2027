import type { AppState, Habit, LifeArea, MoneyEntry } from '../types'
import { addDays, hourOf, monthKey, todayKey, weekDays } from './dates'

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
  const gymHabit = state.habits.find((habit) => habit.id === 'h-gym' || habit.area === 'gimnasio')
  const fromHabits = new Set([...(gymHabit?.logs ?? []), ...(gymHabit?.minLogs ?? [])])
  const fromWorkouts = new Set(state.workouts.filter((item) => item.minutes >= 45).map((item) => item.date))
  return days.filter((day) => fromHabits.has(day) || fromWorkouts.has(day)).length
}

export function latestWeight(state: AppState): number | null {
  return state.weights.at(-1)?.lb ?? null
}

export function dayItems(state: AppState, day = todayKey()) {
  const priorities = state.prioritiesByDate[day] ?? []
  const agenda = state.agenda.filter((item) => item.date === day && !item.routine)
  return { priorities, agenda }
}

export function dayProgress(state: AppState, day = todayKey()): { done: number; total: number; pct: number } {
  const { priorities, agenda } = dayItems(state, day)
  const items = [
    ...priorities.map((item) => item.done),
    ...agenda.map((item) => item.done),
  ]
  const total = items.length
  const done = items.filter(Boolean).length
  return { done, total, pct: total === 0 ? 0 : Math.round((done / total) * 100) }
}

export function workProgress(state: AppState, day = todayKey()): { done: number; total: number; pct: number } {
  const items = [
    ...(state.prioritiesByDate[day] ?? []).filter((item) => item.area === 'trabajo'),
    ...state.agenda.filter((item) => item.date === day && item.area === 'trabajo'),
  ]
  const total = items.length
  const done = items.filter((item) => item.done).length
  return { done, total, pct: total === 0 ? 0 : Math.round((done / total) * 100) }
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
  if (state.workouts.some((item) => item.date === day) || state.moves.some((move) => move.date === day && move.minutes > 0)) {
    touched.gimnasio = true
  }
  return touched
}

export function timedNudge(state: AppState, now = new Date()): string | null {
  const day = todayKey(now)
  const hour = now.getHours()
  const minute = now.getMinutes()
  const weekday = now.getDay()
  const water = state.waterByDate[day] ?? 0
  if (hour < 7 && water < 1) return 'Mañana: un vaso de agua y el primer paso.'
  if (weekday >= 1 && weekday <= 5 && hour === 17 && minute >= 0 && minute <= 25) {
    return 'A las 17:30 toca gimnasio. Deja lista la ropa.'
  }
  if (hour === 21 && minute >= 20) return 'A las 21:30 prepara el sueño. Meta: intentar dormir a las 22:00.'
  if (hour >= 21 && !state.ritualByDate[day]?.closed) {
    return 'Cierra el día: misiones, lo pendiente y el primer paso de mañana.'
  }
  return null
}

export function nextAction(state: AppState, day = todayKey()): { title: string; hint: string } {
  const ritual = state.ritualByDate[day]
  const water = state.waterByDate[day] ?? 0
  if (water < 1) {
    return { title: 'Toma un vaso de agua', hint: 'Misión base. Un vaso ya cuenta para arrancar.' }
  }
  if (!ritual?.firstStep) {
    return { title: 'Elige un primer paso de 2 minutos', hint: 'Arrancar es lo más difícil. Hazlo pequeño y concreto.' }
  }
  const open = (state.prioritiesByDate[day] ?? []).filter((item) => !item.done)
  const nowHour = new Date().getHours()
  const current = day === todayKey() ? open.find((item) => hourOf(item.time) === nowHour) : undefined
  const timed = [...open].filter((item) => item.time).sort((a, b) => a.time.localeCompare(b.time))[0]
  const nextMission = current ?? timed ?? open[0]
  if (nextMission) {
    return {
      title: nextMission.title,
      hint: nextMission.time ? `${nextMission.time} · una sola misión en este bloque.` : 'Una sola misión. Lo pendiente sigue visible abajo.',
    }
  }
  const openHabit = state.habits.find((habit) => habit.nonNegotiable && !habitDone(habit, day))
  if (openHabit) {
    return {
      title: openHabit.allowMin ? openHabit.name : openHabit.name,
      hint: openHabit.allowMin ? 'Hábito base del día.' : 'Esta misión se cumple completa.',
    }
  }
  if (!ritual.closed && new Date().getHours() >= 21) {
    return { title: 'Cierra el día', hint: 'Revisa el avance, pasa lo incompleto a la lista y deja el primer paso de mañana.' }
  }
  return { title: ritual.firstStep, hint: 'Si ya lo hiciste, marca una misión o descansa sin recuperar todo de golpe.' }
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
