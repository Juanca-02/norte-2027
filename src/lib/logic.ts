import type { AppState, Habit, MoneyEntry } from '../types'
import { addDays, monthKey, todayKey } from './dates'

export function money(amount: number): string {
  return new Intl.NumberFormat('es-GT', {
    style: 'currency',
    currency: 'GTQ',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function streak(habit: Habit, from = todayKey()): number {
  const set = new Set(habit.logs)
  let count = 0
  let cursor = set.has(from) ? from : addDays(from, -1)
  while (set.has(cursor)) {
    count += 1
    cursor = addDays(cursor, -1)
  }
  return count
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
