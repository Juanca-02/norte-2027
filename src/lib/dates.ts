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

export function nowIso(): string {
  return new Date().toISOString()
}

export function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}
