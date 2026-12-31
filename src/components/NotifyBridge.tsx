import { useEffect } from 'react'
import { fireDueReminders, registerReminderSync, syncReminders } from '../lib/notify'
import { useStore } from '../store'

export function NotifyBridge() {
  const { state } = useStore()

  useEffect(() => {
    if (!state.notificationsOn) return
    let cancelled = false
    const timers: number[] = []

    const arm = async () => {
      const reminders = await syncReminders(state)
      if (cancelled) return
      await registerReminderSync()
      await fireDueReminders()
      const now = Date.now()
      for (const reminder of reminders) {
        if (reminder.fired) continue
        const delay = reminder.at - now
        if (delay < 0 || delay > 18 * 60 * 60 * 1000) continue
        timers.push(window.setTimeout(() => void fireDueReminders(), delay + 250))
      }
    }

    void arm()
    const interval = window.setInterval(() => void fireDueReminders(), 30_000)
    const onVisible = () => {
      if (document.visibilityState === 'visible') void fireDueReminders()
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      cancelled = true
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisible)
      for (const timer of timers) window.clearTimeout(timer)
    }
  }, [state])

  return null
}
