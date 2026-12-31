const CACHE = 'norte-2027-v9'
const REMINDER_DB = 'norte-2027-reminders'
const REMINDER_STORE = 'items'

function scoped(path) {
  return new URL(path, self.registration.scope).href
}

const SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./favicon.svg",
  "./apple-touch-icon.png",
  "./icon-192.png",
  "./icon-512.png",
  "./assets/index-Bm5hG03z.css",
  "./assets/index-BTZ-EQtE.js"
]

function openReminders() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(REMINDER_DB, 1)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(REMINDER_STORE)) {
        db.createObjectStore(REMINDER_STORE, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function readReminderItems() {
  const db = await openReminders()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(REMINDER_STORE, 'readonly')
    const request = tx.objectStore(REMINDER_STORE).getAll()
    request.onsuccess = () => resolve(request.result || [])
    request.onerror = () => reject(request.error)
  })
}

async function putReminder(item) {
  const db = await openReminders()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(REMINDER_STORE, 'readwrite')
    tx.objectStore(REMINDER_STORE).put(item)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

async function fireDueReminders() {
  const items = await readReminderItems()
  const now = Date.now()
  for (const item of items) {
    if (item.fired || item.at > now) continue
    await self.registration.showNotification(item.title, {
      body: item.body,
      icon: scoped('./icon-192.png'),
      badge: scoped('./icon-192.png'),
      tag: item.id,
      data: { url: scoped('./') },
    })
    await putReminder({ ...item, fired: true })
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL.map(scoped))))
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))),
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  event.respondWith(
    fetch(request)
      .then((response) => {
        const copy = response.clone()
        caches.open(CACHE).then((cache) => cache.put(request, copy))
        return response
      })
      .catch(async () => {
        const cached = await caches.match(request)
        if (cached) return cached
        if (request.mode === 'navigate') return caches.match(scoped('./index.html'))
        return Response.error()
      }),
  )
})

self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'norte-reminders') event.waitUntil(fireDueReminders())
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      const open = clients.find((client) => 'focus' in client)
      if (open) return open.focus()
      return self.clients.openWindow(scoped('./'))
    }),
  )
})

self.addEventListener('message', (event) => {
  if (event.data === 'norte-fire-reminders') event.waitUntil(fireDueReminders())
})
