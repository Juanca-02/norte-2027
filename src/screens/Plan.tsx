import { useState } from 'react'
import { AREAS, areaLabel } from '../lib/areas'
import { daysUntil, formatShort, todayKey, uid, weekDays } from '../lib/dates'
import { gymSessionsThisWeek } from '../lib/logic'
import { useStore } from '../store'
import type { LifeArea } from '../types'

export function Plan() {
  const { state, setState } = useStore()
  const today = todayKey()
  const days = weekDays(today)
  const [title, setTitle] = useState('')
  const [why, setWhy] = useState('')
  const [agendaTitle, setAgendaTitle] = useState('')
  const [agendaDate, setAgendaDate] = useState(today)
  const [agendaTime, setAgendaTime] = useState('')
  const [agendaArea, setAgendaArea] = useState<LifeArea>('trabajo')
  const gymDone = gymSessionsThisWeek(state, today)

  return (
    <section className="screen">
      <header className="hero">
        <p className="eyebrow">Plan 2027</p>
        <h1>La semana y el año</h1>
        <p className="lead">Equilibra trabajo, universidad, extras y gimnasio. La semana pesa más que un día perfecto.</p>
      </header>

      <div className="week">
        {days.map((day) => {
          const items = state.agenda.filter((item) => item.date === day)
          return (
            <article key={day} className={day === today ? 'day on' : 'day'}>
              <strong>{formatShort(day)}</strong>
              <span>{items.length} citas</span>
            </article>
          )
        })}
      </div>

      <div className="card">
        <h2>Balance de la semana</h2>
        <div className="area-row">
          {AREAS.filter((item) => item.id !== 'personal').map((item) => {
            const count = state.agenda.filter((row) => days.includes(row.date) && row.area === item.id).length
            return (
              <span key={item.id} className="area-pill">
                {item.label} · {count}
              </span>
            )
          })}
        </div>
        <p className="muted">Gimnasio cumplido {gymDone}/{state.gymWeeklyGoal} días. Un bloque por área ya es avance.</p>
      </div>

      <div className="card">
        <h2>Agenda de la semana</h2>
        <ul className="plain">
          {state.agenda
            .filter((item) => days.includes(item.date))
            .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
            .map((item) => (
              <li key={item.id}>
                <span>
                  {formatShort(item.date)} {item.time} · {item.title} · {areaLabel(item.area)}
                </span>
                <button
                  className="ghost"
                  onClick={() => setState((prev) => ({ ...prev, agenda: prev.agenda.filter((row) => row.id !== item.id) }))}
                >
                  Quitar
                </button>
              </li>
            ))}
        </ul>
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault()
            if (!agendaTitle.trim()) return
            setState((prev) => ({
              ...prev,
              agenda: [
                ...prev.agenda,
                {
                  id: uid(),
                  date: agendaDate,
                  time: agendaTime,
                  title: agendaTitle.trim(),
                  done: false,
                  area: agendaArea,
                },
              ],
            }))
            setAgendaTitle('')
          }}
        >
          <input type="date" value={agendaDate} onChange={(e) => setAgendaDate(e.target.value)} />
          <input type="time" value={agendaTime} onChange={(e) => setAgendaTime(e.target.value)} />
          <input value={agendaTitle} onChange={(e) => setAgendaTitle(e.target.value)} placeholder="Nuevo compromiso" />
          <div className="chips">
            {AREAS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={agendaArea === item.id ? 'chip on' : 'chip'}
                onClick={() => setAgendaArea(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button className="primary" type="submit">
            Agregar a la agenda
          </button>
        </form>
      </div>

      <div className="card">
        <h2>Propósitos {state.year}</h2>
        {state.purposes.map((purpose) => (
          <article key={purpose.id} className="purpose">
            <div className="row between">
              <strong>{purpose.title}</strong>
              <span className="muted">{daysUntil(purpose.targetDate)} días</span>
            </div>
            {purpose.why && <p className="muted">{purpose.why}</p>}
            <input
              type="range"
              min={0}
              max={100}
              value={purpose.progress}
              onChange={(e) =>
                setState((prev) => ({
                  ...prev,
                  purposes: prev.purposes.map((item) =>
                    item.id === purpose.id
                      ? { ...item, progress: Number(e.target.value), done: Number(e.target.value) === 100 }
                      : item,
                  ),
                }))
              }
            />
            <div className="row between">
              <span>{purpose.progress}%</span>
              <button
                className="ghost"
                onClick={() =>
                  setState((prev) => ({ ...prev, purposes: prev.purposes.filter((item) => item.id !== purpose.id) }))
                }
              >
                Quitar
              </button>
            </div>
          </article>
        ))}
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault()
            if (!title.trim()) return
            setState((prev) => ({
              ...prev,
              purposes: [
                ...prev.purposes,
                {
                  id: uid(),
                  title: title.trim(),
                  why: why.trim(),
                  targetDate: `${prev.year}-12-31`,
                  progress: 0,
                  notes: '',
                  done: false,
                },
              ],
            }))
            setTitle('')
            setWhy('')
          }}
        >
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nuevo propósito" />
          <input value={why} onChange={(e) => setWhy(e.target.value)} placeholder="Por qué te importa" />
          <button className="primary" type="submit">
            Guardar propósito
          </button>
        </form>
      </div>
    </section>
  )
}
