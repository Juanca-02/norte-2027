import { useState } from 'react'
import { todayKey, uid } from '../lib/dates'
import { compressImage, dailyAllowance, gymSessionsThisWeek, money, monthBalance, weekCount } from '../lib/logic'
import { defaultHabits, emptyState, exportState, WHEEL_AREAS } from '../lib/storage'
import { useStore } from '../store'
import type { MoreView } from '../types'

const MENU: { id: MoreView; title: string; hint: string }[] = [
  { id: 'finanzas', title: 'Finanzas', hint: 'Ingresos, gastos y lo que te queda' },
  { id: 'vision', title: 'Visión', hint: 'Lo que quieres tener a la vista' },
  { id: 'rueda', title: 'Rueda de la vida', hint: 'Cómo está cada área' },
  { id: 'salud', title: 'Salud', hint: 'Comidas, peso y movimiento' },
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
  const { income, spent, left } = monthBalance(state)
  const allowance = dailyAllowance(state)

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
  return (
    <>
      <header className="hero compact">
        <h1>Rueda de la vida</h1>
        <p className="lead">Del 1 al 10, sin adornos. Sirve para ver dónde apretar.</p>
      </header>
      {WHEEL_AREAS.map((area) => (
        <label key={area} className="card slider">
          <div className="row between">
            <strong>{area}</strong>
            <span>{state.wheel[area] ?? 5}</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            value={state.wheel[area] ?? 5}
            onChange={(e) =>
              setState((prev) => ({ ...prev, wheel: { ...prev.wheel, [area]: Number(e.target.value) } }))
            }
          />
        </label>
      ))}
    </>
  )
}

function Health() {
  const { state, setState } = useStore()
  const today = todayKey()
  const [meal, setMeal] = useState('')
  const [kg, setKg] = useState('')
  const [mins, setMins] = useState('')
  const moved = state.moves.filter((item) => item.date === today).reduce((sum, item) => sum + item.minutes, 0)

  return (
    <>
      <header className="hero compact">
        <h1>Salud</h1>
        <p className="lead">
          Gimnasio y comidas, sin extremos. El peso es opcional y semanal. Esto no reemplaza a un médico ni a un
          nutricionista.
        </p>
      </header>
      <div className="stats">
        <div className="stat">
          <span>Gym esta semana</span>
          <strong>
            {gymSessionsThisWeek(state)}/{state.gymWeeklyGoal}
          </strong>
        </div>
        <div className="stat">
          <span>Movimiento hoy</span>
          <strong>{moved} min</strong>
        </div>
        <div className="stat">
          <span>Último peso</span>
          <strong>{state.weights.at(-1)?.kg ?? '—'} kg</strong>
        </div>
      </div>
      <p className="muted">Si hoy no da para el gym completo, 15 minutos también suman a la semana.</p>
      <form
        className="card stack"
        onSubmit={(e) => {
          e.preventDefault()
          if (!meal.trim()) return
          setState((prev) => ({ ...prev, meals: [...prev.meals, { id: uid(), date: today, text: meal.trim() }] }))
          setMeal('')
        }}
      >
        <h2>Qué comiste</h2>
        <input value={meal} onChange={(e) => setMeal(e.target.value)} placeholder="Almorcé pollo con verduras" />
        <button className="primary" type="submit">
          Anotar comida
        </button>
      </form>
      <ul className="plain card">
        {state.meals
          .filter((item) => item.date === today)
          .map((item) => (
            <li key={item.id}>{item.text}</li>
          ))}
      </ul>
      <form
        className="card inline"
        onSubmit={(e) => {
          e.preventDefault()
          const value = Number(kg)
          if (!value) return
          setState((prev) => ({ ...prev, weights: [...prev.weights, { id: uid(), date: today, kg: value }] }))
          setKg('')
        }}
      >
        <input inputMode="decimal" value={kg} onChange={(e) => setKg(e.target.value)} placeholder="Peso kg" />
        <button type="submit">Guardar</button>
      </form>
      <form
        className="card inline"
        onSubmit={(e) => {
          e.preventDefault()
          const value = Number(mins)
          if (!value) return
          setState((prev) => ({ ...prev, moves: [...prev.moves, { id: uid(), date: today, minutes: value }] }))
          setMins('')
        }}
      >
        <input inputMode="numeric" value={mins} onChange={(e) => setMins(e.target.value)} placeholder="Minutos" />
        <button type="submit">Moverme</button>
      </form>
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
  const { state, setState } = useStore()

  return (
    <>
      <header className="hero compact">
        <h1>Ajustes</h1>
      </header>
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
        />
      </div>
      <div className="card stack">
        <h2>Instalar en el teléfono</h2>
        <p className="muted">
          Ábrela desde https://juanca-02.github.io/norte-2027/ . En Android usa Instalar o Agregar a pantalla de
          inicio. En iPhone: Safari, Compartir, Agregar a pantalla de inicio.
        </p>
        <p className="muted">Después de la primera visita, tus datos quedan en el teléfono y puedes usarla sin la PC.</p>
      </div>
      <div className="card stack">
        <h2>Plantilla de equilibrio</h2>
        <p className="muted">Carga hábitos base de gym, comida, cierre del día y sueño, si todavía no los tienes.</p>
        <button
          onClick={() =>
            setState((prev) => ({
              ...prev,
              gymWeeklyGoal: prev.gymWeeklyGoal || 3,
              habits: prev.habits.length > 0 ? prev.habits : defaultHabits(),
              purposes:
                prev.purposes.length > 0
                  ? prev.purposes
                  : [
                      {
                        id: 'p-balance',
                        title: 'Sostener trabajo y universidad sin quemarme',
                        why: '',
                        targetDate: '2027-12-31',
                        progress: 0,
                        notes: '',
                        done: false,
                      },
                      {
                        id: 'p-gym',
                        title: 'Ir al gimnasio 3 veces por semana',
                        why: '',
                        targetDate: '2027-12-31',
                        progress: 0,
                        notes: '',
                        done: false,
                      },
                    ],
            }))
          }
        >
          Cargar plantilla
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
              setState(() => ({ ...emptyState(), ...parsed, version: 3 }))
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
