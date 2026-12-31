import { useState } from 'react'
import { AREAS, areaLabel } from '../lib/areas'
import { formatLong, greeting, todayKey, uid } from '../lib/dates'
import { areasTouchedToday, gymSessionsThisWeek, habitDone, nextAction, weekCount } from '../lib/logic'
import { defaultHabits } from '../lib/storage'
import { useStore } from '../store'
import type { Energy, LifeArea } from '../types'

const ENERGY: { id: Energy; label: string }[] = [
  { id: 'low', label: 'Baja' },
  { id: 'ok', label: 'Normal' },
  { id: 'high', label: 'Alta' },
]

export function Today() {
  const { state, setState } = useStore()
  const today = todayKey()
  const ritual = state.ritualByDate[today] ?? { firstStep: '', closed: false, note: '' }
  const [firstStep, setFirstStep] = useState(ritual.firstStep)
  const [priority, setPriority] = useState('')
  const [area, setArea] = useState<LifeArea>('trabajo')
  const [closeNote, setCloseNote] = useState(ritual.note)
  const priorities = state.prioritiesByDate[today] ?? []
  const next = nextAction(state, today)
  const touched = areasTouchedToday(state, today)
  const gymHabit = state.habits.find((habit) => habit.area === 'gimnasio')
  const gymDone = gymSessionsThisWeek(state, today)
  const gymGoal = gymHabit?.weeklyTarget || state.gymWeeklyGoal

  const saveRitual = (patch: Partial<typeof ritual>) => {
    setState((prev) => ({
      ...prev,
      ritualByDate: {
        ...prev.ritualByDate,
        [today]: { ...ritual, ...prev.ritualByDate[today], ...patch },
      },
    }))
  }

  const markHabit = (id: string, mode: 'full' | 'min' | 'clear') => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((habit) => {
        if (habit.id !== id) return habit
        const logs = habit.logs.filter((day) => day !== today)
        const minLogs = (habit.minLogs ?? []).filter((day) => day !== today)
        if (mode === 'full') logs.push(today)
        if (mode === 'min') minLogs.push(today)
        return { ...habit, logs, minLogs }
      }),
    }))
  }

  return (
    <section className="screen">
      <header className="hero">
        <p className="eyebrow">{formatLong(today)}</p>
        <h1>{greeting(state.name)}</h1>
        <p className="lead">Un paso a la vez. Lo mínimo también cuenta.</p>
      </header>

      <div className="card">
        <h2>Energía de hoy</h2>
        <div className="chips">
          {ENERGY.map((item) => (
            <button
              key={item.id}
              className={state.energyByDate[today] === item.id ? 'chip on' : 'chip'}
              onClick={() => setState((prev) => ({ ...prev, energyByDate: { ...prev.energyByDate, [today]: item.id } }))}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {state.habits.length === 0 && (
        <div className="card stack">
          <h2>Arranquemos simple</h2>
          <p className="muted">Cargo 4 hábitos base: gimnasio, comida, cerrar el día y sueño.</p>
          <button className="primary" onClick={() => setState((prev) => ({ ...prev, habits: defaultHabits() }))}>
            Cargar hábitos base
          </button>
        </div>
      )}

      <article className="now-card">
        <p className="eyebrow">Ahora</p>
        <h2>{next.title}</h2>
        <p>{next.hint}</p>
      </article>

      <div className="card stack">
        <h2>Primer paso</h2>
        <p className="muted">Tan pequeño que dé pena no hacerlo.</p>
        <form
          className="inline"
          onSubmit={(e) => {
            e.preventDefault()
            saveRitual({ firstStep: firstStep.trim() })
          }}
        >
          <input
            value={firstStep}
            onChange={(e) => setFirstStep(e.target.value)}
            placeholder="Ej. ponerme la ropa del gym"
          />
          <button type="submit">Guardar</button>
        </form>
      </div>

      <div className="card">
        <h2>Esta semana</h2>
        <div className="area-row">
          {AREAS.filter((item) => item.id !== 'personal').map((item) => (
            <span key={item.id} className={touched[item.id] ? 'area-pill on' : 'area-pill'}>
              {item.label}
            </span>
          ))}
        </div>
        <p className="muted">
          Gimnasio {gymDone}/{gymGoal}. Si un día se cae, mañana retomas. No hace falta recuperar todo de golpe.
        </p>
      </div>

      <div className="card">
        <div className="row between">
          <h2>Tres cosas, no treinta</h2>
          <span className="muted">
            {priorities.filter((item) => item.done).length}/{priorities.length || 3}
          </span>
        </div>
        <ul className="checks">
          {priorities.map((item) => (
            <li key={item.id}>
              <label>
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() =>
                    setState((prev) => ({
                      ...prev,
                      prioritiesByDate: {
                        ...prev.prioritiesByDate,
                        [today]: (prev.prioritiesByDate[today] ?? []).map((row) =>
                          row.id === item.id ? { ...row, done: !row.done } : row,
                        ),
                      },
                    }))
                  }
                />
                <span className={item.done ? 'done' : ''}>
                  {item.title}
                  <small className="muted"> · {areaLabel(item.area)}</small>
                </span>
              </label>
            </li>
          ))}
        </ul>
        {priorities.length < 3 && (
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault()
              if (!priority.trim() || priorities.length >= 3) return
              setState((prev) => ({
                ...prev,
                prioritiesByDate: {
                  ...prev.prioritiesByDate,
                  [today]: [
                    ...(prev.prioritiesByDate[today] ?? []),
                    { id: uid(), title: priority.trim(), done: false, time: '', area },
                  ],
                },
              }))
              setPriority('')
            }}
          >
            <div className="chips">
              {AREAS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={area === item.id ? 'chip on' : 'chip'}
                  onClick={() => setArea(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="inline">
              <input value={priority} onChange={(e) => setPriority(e.target.value)} placeholder="Qué sí o sí hoy" />
              <button type="submit">Sumar</button>
            </div>
          </form>
        )}
      </div>

      <div className="card">
        <h2>Hábitos base</h2>
        {state.habits
          .filter((habit) => habit.nonNegotiable)
          .map((habit) => {
            const full = habit.logs.includes(today)
            const min = (habit.minLogs ?? []).includes(today)
            return (
              <div key={habit.id} className="habit-mini">
                <div>
                  <strong>{habit.name}</strong>
                  <p className="muted">
                    {weekCount(habit)}/{habit.weeklyTarget} esta semana
                    {min ? ' · versión corta' : ''}
                  </p>
                </div>
                <div className="chips">
                  <button className={full ? 'chip on' : 'chip'} onClick={() => markHabit(habit.id, full ? 'clear' : 'full')}>
                    Hecho
                  </button>
                  <button className={min ? 'chip on' : 'chip'} onClick={() => markHabit(habit.id, min ? 'clear' : 'min')}>
                    Mínimo
                  </button>
                </div>
              </div>
            )
          })}
      </div>

      <div className="card stack">
        <h2>Cerrar el día</h2>
        <p className="muted">Dos minutos. Sin juicio. Solo el siguiente paso de mañana.</p>
        <textarea
          rows={3}
          value={closeNote}
          onChange={(e) => setCloseNote(e.target.value)}
          placeholder="Mañana empiezo por..."
        />
        <button
          className="primary"
          onClick={() => {
            saveRitual({ closed: true, note: closeNote.trim() })
            const closeHabit = state.habits.find((habit) => habit.name.toLowerCase().includes('cerrar'))
            if (closeHabit && !habitDone(closeHabit, today)) markHabit(closeHabit.id, 'full')
          }}
        >
          {ritual.closed ? 'Día cerrado' : 'Cerrar el día'}
        </button>
      </div>
    </section>
  )
}
