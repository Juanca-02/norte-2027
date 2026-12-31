import type { AppState, Priority } from '../types'
import { todayKey } from './dates'

const DB_NAME = 'norte-2027-reminders'
const STORE = 'items'

export interface Reminder {
  id: string
  at: number
  title: string
  body: string
  fired: boolean
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error)
  })
}

export async function readReminders(): Promise<Reminder[]> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly')
    const request = tx.objectStore(STORE).getAll()
    request.onsuccess = () => resolve((request.result as Reminder[]) ?? [])
    request.onerror = () => reject(request.error)
  })
}

export async function writeReminders(items: Reminder[]): Promise<void> {
  const db = await openDb()
  const tx = db.transaction(STORE, 'readwrite')
  const store = tx.objectStore(STORE)
  store.clear()
  for (const item of items) store.put(item)
  await txDone(tx)
}

export async function markReminderFired(id: string): Promise<void> {
  const db = await openDb()
  const tx = db.transaction(STORE, 'readwrite')
  const store = tx.objectStore(STORE)
  const current = await new Promise<Reminder | undefined>((resolve, reject) => {
    const request = store.get(id)
    request.onsuccess = () => resolve(request.result as Reminder | undefined)
    request.onerror = () => reject(request.error)
  })
  if (current) store.put({ ...current, fired: true })
  await txDone(tx)
}

function atTime(day: string, time: string): number {
  return new Date(`${day}T${time}:00`).getTime()
}

function pendingTitles(items: Priority[]): string[] {
  return items.filter((item) => !item.done).map((item) => (item.time ? `${item.time} ${item.title}` : item.title))
}

export function buildReminders(state: AppState, now = new Date()): Reminder[] {
  const day = todayKey(now)
  const missions = state.prioritiesByDate[day] ?? []
  const open = pendingTitles(missions)
  const reminders: Reminder[] = []

  const add = (id: string, time: string, title: string, body: string) => {
    const at = atTime(day, time)
    reminders.push({ id: `${day}:${id}`, at, title, body, fired: false })
  }

  for (const mission of missions) {
    if (mission.done || !mission.time) continue
    add(`mission:${mission.id}`, mission.time.slice(0, 5), 'Misión programada', `${mission.time} · ${mission.title}`)
  }

  if (open.length > 0) {
    add('pending-am', '07:00', 'Pendientes de hoy', open.slice(0, 3).join(' · '))
    add('pending-pm', '16:00', 'Siguen pendientes', open.slice(0, 3).join(' · '))
    add('pending-night', '21:00', 'Cierra el día', `${open.length} misiones abiertas. Pasa lo incompleto y deja el primer paso.`)
  }

  const gym = state.habits.find((habit) => habit.id === 'h-gym')
  const gymDone = Boolean(gym?.logs.includes(day))
  const weekday = now.getDay()
  if (weekday >= 1 && weekday <= 5 && !gymDone) {
    add('gym', '17:15', 'Gimnasio a las 17:30', 'Deja lista la ropa. El gimnasio se marca completo.')
  }

  if (!state.ritualByDate[day]?.closed) {
    add('sleep', '21:30', 'Preparar el sueño', 'Baja pantallas. Meta: intentar dormir a las 22:00.')
  }

  return reminders
}

export async function syncReminders(state: AppState): Promise<Reminder[]> {
  const previous = await readReminders().catch(() => [] as Reminder[])
  const fired = new Map(previous.map((item) => [item.id, item.fired]))
  const next = buildReminders(state).map((item) => ({ ...item, fired: fired.get(item.id) ?? false }))
  await writeReminders(next)
  return next
}

export async function requestNotifyPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) return 'denied'
  if (Notification.permission === 'granted') return 'granted'
  return Notification.requestPermission()
}

export async function registerReminderSync(): Promise<void> {
  if (!('serviceWorker' in navigator)) return
  const registration = await navigator.serviceWorker.ready
  const periodic = registration as ServiceWorkerRegistration & {
    periodicSync?: { register: (tag: string, options: { minInterval: number }) => Promise<void> }
  }
  try {
    await periodic.periodicSync?.register('norte-reminders', { minInterval: 15 * 60 * 1000 })
  } catch {
    // Periodic sync is optional. Timed alerts still work while the app is open.
  }
}

export async function showReminder(reminder: Reminder): Promise<void> {
  if (!('Notification' in window) || Notification.permission !== 'granted') return
  const payload = {
    body: reminder.body,
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: reminder.id,
    data: { url: './' },
  }
  const registration = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined
  if (registration) {
    await registration.showNotification(reminder.title, payload)
  } else {
    new Notification(reminder.title, payload)
  }
  await markReminderFired(reminder.id)
}

export async function fireDueReminders(now = Date.now()): Promise<number> {
  const items = await readReminders().catch(() => [] as Reminder[])
  let shown = 0
  for (const item of items) {
    if (item.fired || item.at > now) continue
    await showReminder(item)
    shown += 1
  }
  return shown
}
