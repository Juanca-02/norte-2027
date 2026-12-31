import { useState } from 'react'
import { InstallHint } from './components/InstallHint'
import { NotifyBridge } from './components/NotifyBridge'
import { More } from './screens/More'
import { Onboarding } from './screens/Onboarding'
import { Certs } from './screens/Certs'
import { Plan } from './screens/Plan'
import { Today } from './screens/Today'
import { StoreProvider, useStore } from './store'
import type { Tab } from './types'

const TABS: { id: Tab; label: string }[] = [
  { id: 'hoy', label: 'Ahora' },
  { id: 'rutas', label: 'Portales' },
  { id: 'plan', label: 'Plan' },
  { id: 'mas', label: 'Más' },
]

function SaveStatus() {
  const { savedAt } = useStore()
  if (!savedAt) return null
  const stamp = new Date(savedAt)
  const time = `${String(stamp.getHours()).padStart(2, '0')}:${String(stamp.getMinutes()).padStart(2, '0')}`
  return (
    <p className="save-status">
      Avance guardado en este teléfono · {time}
    </p>
  )
}

function Shell() {
  const { state } = useStore()
  const [tab, setTab] = useState<Tab>('hoy')

  if (!state.onboarded) return <Onboarding />

  return (
    <div className="app">
      <NotifyBridge />
      <main>
        <InstallHint />
        <SaveStatus />
        {tab === 'hoy' && <Today />}
        {tab === 'rutas' && <Certs />}
        {tab === 'plan' && <Plan />}
        {tab === 'mas' && <More />}
      </main>
      <nav className="nav">
        {TABS.map((item) => (
          <button key={item.id} className={tab === item.id ? 'on' : ''} onClick={() => setTab(item.id)}>
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  )
}
