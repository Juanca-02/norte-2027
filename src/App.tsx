import { useState } from 'react'
import { InstallHint } from './components/InstallHint'
import { Habits } from './screens/Habits'
import { More } from './screens/More'
import { Onboarding } from './screens/Onboarding'
import { Plan } from './screens/Plan'
import { Today } from './screens/Today'
import { StoreProvider, useStore } from './store'
import type { Tab } from './types'

const TABS: { id: Tab; label: string }[] = [
  { id: 'hoy', label: 'Ahora' },
  { id: 'plan', label: 'Plan' },
  { id: 'habitos', label: 'Hábitos' },
  { id: 'mas', label: 'Más' },
]

function Shell() {
  const { state } = useStore()
  const [tab, setTab] = useState<Tab>('hoy')

  if (!state.onboarded) return <Onboarding />

  return (
    <div className="app">
      <main>
        <InstallHint />
        {tab === 'hoy' && <Today />}
        {tab === 'plan' && <Plan />}
        {tab === 'habitos' && <Habits />}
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
