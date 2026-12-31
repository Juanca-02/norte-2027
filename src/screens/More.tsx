import { useState } from 'react'
import { todayKey, uid } from '../lib/dates'
import { compressImage, dailyAllowance, gymSessionsThisWeek, money, monthBalance, weekCount } from '../lib/logic'
import { requestNotifyPermission, registerReminderSync } from '../lib/notify'
import { emptyState, exportState, WHEEL_AREAS } from '../lib/storage'
import { personalState } from '../lib/profile'
import { Health } from './Health'
import { useStore } from '../store'
import { Habits } from './Habits'
import type { MoreView } from '../types'

const MENU: { id: MoreView; title: string; hint: string }[] = [
  { id: 'finanzas', title: 'Finanzas', hint: 'Ingresos, gastos y lo que te queda' },
  { id: 'vision', title: 'Visión', hint: 'Lo que quieres tener a la vista' },
  { id: 'rueda', title: 'Rueda de la vida', hint: 'Nota del 1 al 10 en cada área' },
  { id: 'salud', title: 'Salud', hint: 'Gym, peso, comida y cargas' },
  { id: 'habitos', title: 'Hábitos', hint: 'Constancia semanal y versión corta' },
  { id: 'listas', title: 'Listas', hint: 'Lo que no tiene fecha' },
  { id: 'inbox', title: 'Vaciar la cabeza', hint: 'Notas rápidas' },
  { id: 'revision', title: 'Revisión', hint: 'Cómo va el año' },
  { id: 'ajustes', title: 'Ajustes', hint: 'Tema, instalación y datos' },
]

export function More() {
  const [view, setView] = useState<MoreView>('menu')
  if (view !== 'menu') {
    return (
      <section className="screen">
        <button className="ghost back" onClick={() => setView('menu')}>
          ← Más
        </button>
        {view === 'finanzas' && <Finance />}
        {view === 'vision' && <Vision />}
        {view === 'rueda' && <Wheel />}
        {view === 'salud' && <Health />}
        {view === 'habitos' && <Habits />}
        {view === 'listas' && <Lists />}
        {view === 'inbox' && <Inbox />}
        {view === 'revision' && <Review />}
        {view === 'ajustes' && <Settings />}
      </section>
    )
  }

  return (
    <section className="screen">
      <header className="hero">
        <p className="eyebrow">Más</p>
        <h1>El resto del sistema</h1>
      </header>
      <div className="menu">
        {MENU.map((item) => (
          <button key={item.id} className="menu-item" onClick={() => setView(item.id)}>
            <strong>{item.title}</strong>
            <span>{item.hint}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

function Finance() {
  const { state, setState } = useStore()
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [kind, setKind] = useState<'in' | 'out'>('out')
  const [debtName, setDebtName] = useState('')
  const [debtAmount, setDebtAmount] = useState('')
  const [saveAmount, setSaveAmount] = useState('')
  const { income, spent, left } = monthBalance(state)
  const allowance = dailyAllowance(state)
  const debtTotal = state.debts.reduce((sum, debt) => sum + debt.remaining, 0)

  return (
    <>
      <header className="hero compact">
        <h1>Finanzas</h1>
      </header>
      <div className="stats">
        <div className="stat">
          <span>Entró</span>
          <strong>{money(income)}</strong>
        </div>
        <div className="stat">
          <span>Salió</span>
          <strong>{money(spent)}</strong>
        </div>
        <div className="stat">
          <span>Queda</span>
          <strong>{money(left)}</strong>
        </div>
        <div className="stat">
          <span>Por día</span>
          <strong>{allowance == null ? '—' : money(allowance)}</strong>
        </div>
      </div>
      <form
        className="card stack"
        onSubmit={(e) => {
          e.preventDefault()
          const value = Number(amount)
          if (!value) return
          setState((prev) => ({
            ...prev,
            money: [...prev.money, { id: uid(), date: todayKey(), kind, amount: value, note: note.trim() || kind }],
          }))
          setAmount('')
          setNote('')
        }}
      >
        <div className="chips">
          <button type="button" className={kind === 'out' ? 'chip on' : 'chip'} onClick={() => setKind('out')}>
            Gasto
          </button>
          <button type="button" className={kind === 'in' ? 'chip on' : 'chip'} onClick={() => setKind('in')}>
            Ingreso
          </button>
        </div>
        <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Monto" />
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="En qué fue" />
        <button className="primary" type="submit">
          Anotar
        </button>
      </form>
      <ul className="plain card">
        {state.money
          .slice()
          .reverse()
          .slice(0, 20)
          .map((entry) => (
            <li key={entry.id}>
              <span>
                {entry.date} · {entry.note}
              </span>
              <strong className={entry.kind === 'in' ? 'in' : 'out'}>
                {entry.kind === 'in' ? '+' : '-'}
                {money(entry.amount)}
              </strong>
            </li>
          ))}
      </ul>
      <div className="card stack">
        <h2>Ahorro</h2>
        <p className="muted">
          Llevas {money(state.savings)}
          {state.savingsGoal > 0 ? ` de ${money(state.savingsGoal)}` : '. Pon una meta en Ajustes.'}
        </p>
        <form
          className="inline"
          onSubmit={(e) => {
            e.preventDefault()
            const value = Number(saveAmount)
            if (!value) return
            setState((prev) => ({ ...prev, savings: prev.savings + value }))
            setSaveAmount('')
          }}
        >
          <input inputMode="decimal" value={saveAmount} onChange={(e) => setSaveAmount(e.target.value)} placeholder="Sumar ahorro" />
          <button type="submit">Guardar</button>
        </form>
      </div>
      <form
        className="card stack"
        onSubmit={(e) => {
          e.preventDefault()
          const remaining = Number(debtAmount)
          if (!debtName.trim() || !remaining) return
          setState((prev) => ({
            ...prev,
            debts: [...prev.debts, { id: uid(), name: debtName.trim(), remaining }],
          }))
          setDebtName('')
          setDebtAmount('')
        }}
      >
        <h2>Deudas</h2>
        <p className="muted">Pendiente total: {money(debtTotal)}</p>
        <input value={debtName} onChange={(e) => setDebtName(e.target.value)} placeholder="Nombre de la deuda" />
        <input inputMode="decimal" value={debtAmount} onChange={(e) => setDebtAmount(e.target.value)} placeholder="Saldo" />
        <button className="primary" type="submit">
          Agregar deuda
        </button>
      </form>
      <ul className="plain card">
        {state.debts.map((debt) => (
          <li key={debt.id}>
            <span>{debt.name}</span>
            <strong>{money(debt.remaining)}</strong>
          </li>
        ))}
      </ul>
    </>
  )
}

function Vision() {
  const { state, setState } = useStore()
  const [text, setText] = useState('')
  return (
    <>
      <header className="hero compact">
        <h1>Tablero de visión</h1>
        <p className="lead">Fotos y frases de lo que quieres construir este año.</p>
      </header>
      <div className="photos">
        {state.visionPhotos.map((src) => (
          <img key={src.slice(0, 40)} src={src} alt="Visión" />
        ))}
      </div>
      <label className="file card">
        Agregar foto
        <input
          type="file"
          accept="image/*"
          onChange={async (e) => {
            const file = e.target.files?.[0]
            if (!file) return
            const photo = await compressImage(file)
            setState((prev) => ({ ...prev, visionPhotos: [...prev.visionPhotos, photo].slice(-6) }))
          }}
        />
      </label>
      {state.vision.map((note) => (
        <article key={note.id} className="card">
          {note.text}
        </article>
      ))}
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault()
          if (!text.trim()) return
          setState((prev) => ({ ...prev, vision: [...prev.vision, { id: uid(), text: text.trim() }] }))
          setText('')
        }}
      >
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Una frase para 2027" />
        <button className="primary" type="submit">
          Guardar
        </button>
      </form>
    </>
  )
}

function Wheel() {
  const { state, setState } = useStore()
  const average =
    WHEEL_AREAS.reduce((sum, area) => sum + (state.wheel[area] ?? 5), 0) / WHEEL_AREAS.length
  return (
    <>
      <header className="hero compact">
        <h1>Rueda de la vida</h1>
        <p className="lead">Cada área tiene una nota del 1 al 10. El número grande es en lo que estás ahora.</p>
      </header>
      <div className="card">
        <div className="row between">
          <strong>Promedio de las 8 áreas</strong>
          <span className="wheel-score">{average.toFixed(1)}</span>
        </div>
        <p className="muted">Toca un número para cambiar la nota de esa área. Se guarda sola.</p>
      </div>
      {WHEEL_AREAS.map((area) => {
        const value = state.wheel[area] ?? 5
        return (
          <article key={area} className="card">
            <div className="row between">
              <strong>{area}</strong>
              <span className="wheel-score">
                {value}/10 · {wheelRank(value)}
              </span>
            </div>
            <div className="xp">
              <span style={{ width: `${value * 10}%` }} />
            </div>
            <p className="muted">{wheelHint(value)}</p>
            <div className="wheel-row">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
                <button
                  key={score}
                  className={value === score ? 'chip on' : 'chip'}
                  onClick={() => setState((prev) => ({ ...prev, wheel: { ...prev.wheel, [area]: score } }))}
                >
                  {score}
                </button>
              ))}
            </div>
          </article>
        )
      })}
    </>
  )
}

function Lists() {
  const { state, setState } = useStore()
  const [listName, setListName] = useState('')
  const [itemText, setItemText] = useState<Record<string, string>>({})

  return (
    <>
      <header className="hero compact">
        <h1>Listas</h1>
      </header>
      {state.lists.map((list) => (
        <article key={list.id} className="card">
          <h2>{list.name}</h2>
          <ul className="checks">
            {list.items.map((item) => (
              <li key={item.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={item.done}
                    onChange={() =>
                      setState((prev) => ({
                        ...prev,
                        lists: prev.lists.map((row) =>
                          row.id === list.id
                            ? {
                                ...row,
                                items: row.items.map((entry) =>
                                  entry.id === item.id ? { ...entry, done: !entry.done } : entry,
                                ),
                              }
                            : row,
                        ),
                      }))
                    }
                  />
                  <span className={item.done ? 'done' : ''}>{item.text}</span>
                </label>
              </li>
            ))}
          </ul>
          <form
            className="inline"
            onSubmit={(e) => {
              e.preventDefault()
              const text = (itemText[list.id] ?? '').trim()
              if (!text) return
              setState((prev) => ({
                ...prev,
                lists: prev.lists.map((row) =>
                  row.id === list.id ? { ...row, items: [...row.items, { id: uid(), text, done: false }] } : row,
                ),
              }))
              setItemText((prev) => ({ ...prev, [list.id]: '' }))
            }}
          >
            <input
              value={itemText[list.id] ?? ''}
              onChange={(e) => setItemText((prev) => ({ ...prev, [list.id]: e.target.value }))}
              placeholder="Nuevo ítem"
            />
            <button type="submit">Sumar</button>
          </form>
        </article>
      ))}
      <form
        className="inline"
        onSubmit={(e) => {
          e.preventDefault()
          if (!listName.trim()) return
          setState((prev) => ({ ...prev, lists: [...prev.lists, { id: uid(), name: listName.trim(), items: [] }] }))
          setListName('')
        }}
      >
        <input value={listName} onChange={(e) => setListName(e.target.value)} placeholder="Nueva lista" />
        <button type="submit">Crear</button>
      </form>
    </>
  )
}

function Inbox() {
  const { state, setState } = useStore()
  const [text, setText] = useState('')
  return (
    <>
      <header className="hero compact">
        <h1>Vaciar la cabeza</h1>
        <p className="lead">Suelta lo que te ronda. Después decides si es prioridad, hábito o lista.</p>
      </header>
      <form
        className="inline"
        onSubmit={(e) => {
          e.preventDefault()
          if (!text.trim()) return
          setState((prev) => ({ ...prev, inbox: [...prev.inbox, { id: uid(), text: text.trim(), done: false }] }))
          setText('')
        }}
      >
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Lo que no quieres olvidar" />
        <button type="submit">Soltar</button>
      </form>
      <ul className="checks card">
        {state.inbox.map((item) => (
          <li key={item.id}>
            <label>
              <input
                type="checkbox"
                checked={item.done}
                onChange={() =>
                  setState((prev) => ({
                    ...prev,
                    inbox: prev.inbox.map((row) => (row.id === item.id ? { ...row, done: !row.done } : row)),
                  }))
                }
              />
              <span className={item.done ? 'done' : ''}>{item.text}</span>
            </label>
          </li>
        ))}
      </ul>
    </>
  )
}

function Review() {
  const { state } = useStore()
  const today = todayKey()
  const habitsDone = state.habits.filter((habit) => habit.logs.includes(today) || habit.minLogs?.includes(today)).length
  const avgPurpose =
    state.purposes.length === 0
      ? 0
      : Math.round(state.purposes.reduce((sum, item) => sum + item.progress, 0) / state.purposes.length)
  const { spent, left } = monthBalance(state)
  const wheelAvg =
    WHEEL_AREAS.reduce((sum, area) => sum + (state.wheel[area] ?? 5), 0) / WHEEL_AREAS.length

  return (
    <>
      <header className="hero compact">
        <h1>Revisión</h1>
        <p className="lead">Una foto rápida para no llegar a diciembre preguntándote en qué se fue el año.</p>
      </header>
      <div className="stats">
        <div className="stat">
          <span>Propósitos</span>
          <strong>{avgPurpose}%</strong>
        </div>
        <div className="stat">
          <span>Hábitos hoy</span>
          <strong>
            {habitsDone}/{state.habits.length}
          </strong>
        </div>
        <div className="stat">
          <span>Gym semana</span>
          <strong>
            {gymSessionsThisWeek(state)}/{state.gymWeeklyGoal}
          </strong>
        </div>
        <div className="stat">
          <span>Hábitos semana</span>
          <strong>
            {state.habits.reduce((sum, habit) => sum + weekCount(habit), 0)}/
            {state.habits.reduce((sum, habit) => sum + habit.weeklyTarget, 0) || 0}
          </strong>
        </div>
        <div className="stat">
          <span>Rueda</span>
          <strong>{wheelAvg.toFixed(1)}</strong>
        </div>
        <div className="stat">
          <span>Gastado</span>
          <strong>{money(spent)}</strong>
        </div>
        <div className="stat">
          <span>Saldo mes</span>
          <strong>{money(left)}</strong>
        </div>
      </div>
    </>
  )
}

function Settings() {
  const { state, setState, savedAt } = useStore()
  const [notifyHint, setNotifyHint] = useState('')
  const savedLabel = savedAt
    ? `${String(new Date(savedAt).getHours()).padStart(2, '0')}:${String(new Date(savedAt).getMinutes()).padStart(2, '0')}`
    : 'ahora'

  return (
    <>
      <header className="hero compact">
        <h1>Ajustes</h1>
      </header>
      <div className="card stack">
        <h2>Guardado</h2>
        <p className="muted">
          Cada marca, misión, hábito o nota se guarda sola en este teléfono o navegador. No hay botón de guardar el
          avance. Último guardado: {savedLabel}.
        </p>
        <p className="muted">
          Si cambias de teléfono, borra datos del navegador o usas otro aparato, descarga una copia aquí abajo.
        </p>
      </div>
      <div className="card stack">
        <h2>Avisos</h2>
        <p className="muted">
          Los avisos salen cuando llega la hora de una misión, cuando hay pendientes y en gym o sueño. El teléfono pide
          permiso la primera vez.
        </p>
        <p className="muted">
          {state.notificationsOn
            ? 'Avisos activos. Si la app está cerrada, el teléfono puede mostrarlos al abrir Norte o en segundo plano si Android lo permite.'
            : 'Todavía no hay notificaciones. Actívalas para recibir misiones programadas y pendientes.'}
        </p>
        {notifyHint && <p className="muted">{notifyHint}</p>}
        <button
          className={state.notificationsOn ? 'chip on' : 'primary'}
          onClick={async () => {
            if (state.notificationsOn) {
              setState((prev) => ({ ...prev, notificationsOn: false }))
              setNotifyHint('Avisos apagados.')
              return
            }
            const permission = await requestNotifyPermission()
            if (permission !== 'granted') {
              setNotifyHint('El teléfono no dio permiso. Actívalo en los ajustes del navegador o de la app.')
              return
            }
            setState((prev) => ({ ...prev, notificationsOn: true }))
            await registerReminderSync()
            setNotifyHint('Listo. Te aviso de misiones con hora, pendientes, gym y sueño.')
          }}
        >
          {state.notificationsOn ? 'Apagar avisos' : 'Activar notificaciones'}
        </button>
      </div>
      <div className="card stack">
        <h2>Apariencia</h2>
        <div className="chips">
          <button
            className={state.theme === 'light' ? 'chip on' : 'chip'}
            onClick={() => setState((prev) => ({ ...prev, theme: 'light' }))}
          >
            Cálido
          </button>
          <button
            className={state.theme === 'dark' ? 'chip on' : 'chip'}
            onClick={() => setState((prev) => ({ ...prev, theme: 'dark' }))}
          >
            Noche
          </button>
        </div>
      </div>
      <div className="card stack">
        <h2>Presupuesto del mes</h2>
        <input
          inputMode="decimal"
          defaultValue={state.monthlyBudget || ''}
          onBlur={(e) => setState((prev) => ({ ...prev, monthlyBudget: Number(e.target.value) || 0 }))}
          placeholder="Monto del mes"
        />
      </div>
      <div className="card stack">
        <h2>Meta de ahorro</h2>
        <input
          inputMode="decimal"
          defaultValue={state.savingsGoal || ''}
          onBlur={(e) => setState((prev) => ({ ...prev, savingsGoal: Number(e.target.value) || 0 }))}
          placeholder="Saldo al que quieres llegar"
        />
      </div>
      <div className="card stack">
        <h2>Agua del día</h2>
        <input
          inputMode="numeric"
          defaultValue={state.waterGoal}
          onBlur={(e) => setState((prev) => ({ ...prev, waterGoal: Number(e.target.value) || 8 }))}
        />
        <p className="muted">Vasos. Puedes cambiar la meta cuando quieras.</p>
      </div>
      <div className="card stack">
        <h2>Instalar en el teléfono</h2>
        <p className="muted">
          Ábrela desde https://juanca-02.github.io/norte-2027/ . En Android usa Instalar o Agregar a pantalla de
          inicio. En iPhone: Safari, Compartir, Agregar a pantalla de inicio.
        </p>
        <p className="muted">Después de la primera visita, tus datos quedan en el teléfono y puedes usarla sin la PC.</p>
        <p className="muted">El avance se guarda en este mismo teléfono. La copia de seguridad es la descarga de datos.</p>
      </div>
      <div className="card stack">
        <h2>Perfil JuanCa</h2>
        <p className="muted">Vuelve a cargar horario, hábitos, peso inicial, propósitos y certificaciones.</p>
        <button
          onClick={() => {
            if (confirm('Esto reemplaza el perfil actual por la plantilla de JuanCa.')) {
              setState(() => personalState())
            }
          }}
        >
          Cargar perfil
        </button>
      </div>
      <div className="card stack">
        <h2>Tus datos</h2>
        <button onClick={() => exportState(state)}>Descargar copia</button>
        <label className="file">
          Restaurar copia
          <input
            type="file"
            accept="application/json"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              const parsed = JSON.parse(await file.text())
              setState(() => ({ ...emptyState(), ...parsed, version: 4, profileReady: true }))
            }}
          />
        </label>
        <button
          className="danger"
          onClick={() => {
            if (confirm('Esto borra todo lo guardado en este teléfono o navegador.')) {
              setState(() => emptyState())
            }
          }}
        >
          Borrar todo
        </button>
      </div>
    </>
  )
}

function wheelRank(value: number): string {
  if (value <= 2) return 'E'
  if (value <= 4) return 'D'
  if (value <= 6) return 'C'
  if (value <= 8) return 'B'
  if (value === 9) return 'A'
  return 'S'
}

function wheelHint(value: number): string {
  if (value <= 3) return 'Esta área pide atención. Elige un paso pequeño esta semana.'
  if (value <= 6) return 'Va a medias. Mantén una acción constante.'
  if (value <= 8) return 'Va bien. No sueltes lo que ya funciona.'
  return 'Está fuerte. Sostén el ritmo.'
}
