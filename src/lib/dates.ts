const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

export function todayKey(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1)
}

export function addDays(key: string, days: number): string {
  const date = parseKey(key)
  date.setDate(date.getDate() + days)
  return todayKey(date)
}

export function startOfWeek(key: string): string {
  const date = parseKey(key)
  const day = date.getDay()
  const diff = day === 0 ? -6 : 1 - day
  date.setDate(date.getDate() + diff)
  return todayKey(date)
}

export function weekDays(key: string): string[] {
  const start = startOfWeek(key)
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

export function formatLong(key: string): string {
  const date = parseKey(key)
  return `${WEEKDAYS[date.getDay()]} ${date.getDate()} de ${MONTHS[date.getMonth()]}`
}

export function formatShort(key: string): string {
  const date = parseKey(key)
  return `${WEEKDAYS[date.getDay()].slice(0, 3)} ${date.getDate()}`
}

export function greeting(name: string, date = new Date()): string {
  const hour = date.getHours()
  const hello = hour < 12 ? 'Buenos días' : hour < 19 ? 'Buenas tardes' : 'Buenas noches'
  return name ? `${hello}, ${name}` : hello
}

export function daysUntil(target: string, from = todayKey()): number {
  const a = parseKey(from).getTime()
  const b = parseKey(target).getTime()
  return Math.round((b - a) / 86400000)
}

export function monthKey(key: string): string {
  return key.slice(0, 7)
}

export function addMonths(key: string, delta: number): string {
  const date = parseKey(key)
  date.setMonth(date.getMonth() + delta)
  return todayKey(date)
}

export function formatMonth(key: string): string {
  const date = parseKey(key)
  return `${MONTHS[date.getMonth()]} ${date.getFullYear()}`
}

export function monthCells(key: string): Array<string | null> {
  const date = parseKey(key)
  const year = date.getFullYear()
  const month = date.getMonth()
  const pad = (new Date(year, month, 1).getDay() + 6) % 7
  const total = new Date(year, month + 1, 0).getDate()
  const cells: Array<string | null> = Array.from({ length: pad }, () => null)
  for (let day = 1; day <= total; day += 1) cells.push(todayKey(new Date(year, month, day)))
  return cells
}

export function hourOf(time: string): number | null {
  if (!time) return null
  const hour = Number(time.slice(0, 2))
  return Number.isFinite(hour) ? hour : null
}

export function weekdayIndex(key: string): number {
  return parseKey(key).getDay()
}

export function nowIso(): string {
  return new Date().toISOString()
}

export function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}
