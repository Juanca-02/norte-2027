import { useState } from 'react'
import { DayBoard } from '../components/DayBoard'
import { AREAS } from '../lib/areas'
import { daysUntil, formatLong, formatMonth, monthCells, todayKey, uid } from '../lib/dates'
import { dayProgress, gymSessionsThisWeek } from '../lib/logic'
import { defaultQuests } from '../lib/profile'
import { inferTrack, PURPOSE_LADDER, PURPOSE_TRACKS, purposeBreakdown, purposeHint } from '../lib/purposes'
import { useStore } from '../store'
import type { PurposeTrack } from '../types'

const WEEK_HEAD = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

export function Plan() {
  const { state, setState } = useStore()
  const today = todayKey()
  const [selected, setSelected] = useState(today)
  const [month, setMonth] = useState(today)
  const [title, setTitle] = useState('')
  const [why, setWhy] = useState('')
  const [showPurposeForm, setShowPurposeForm] = useState(false)
  const [track, setTrack] = useState<PurposeTrack>('personal')
  const gymDone = gymSessionsThisWeek(state, today)
  const missions = state.prioritiesByDate[selected] ?? []
  const progress = dayProgress(state, selected)
  const cells = monthCells(month)

  const openDay = (day: string) => {
    setSelected(day)
    setState((prev) => {
      if (prev.prioritiesByDate[day]) return prev
      return {
        ...prev,
        prioritiesByDate: { ...prev.prioritiesByDate, [day]: defaultQuests(day) },
      }
    })
  }

  return (
    <section className="screen">
      <header className="hero">
        <p className="eyebrow">Plan 2027</p>
        <h1>Calendario</h1>
        <p className="lead">Toca un día para ver sus misiones por hora. Así puedes revisar cómo quedó otro día.</p>
      </header>

      <div className="card">
        <div className="row between cal-nav">
          <button
            className="ghost"
            onClick={() => {
              const date = new Date(`${month}T12:00:00`)
              date.setMonth(date.getMonth() - 1)
              setMonth(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`)
            }}
          >
            ←
          </button>
          <h2>{formatMonth(month)}</h2>
          <button
            className="ghost"
            onClick={() => {
              const date = new Date(`${month}T12:00:00`)
              date.setMonth(date.getMonth() + 1)
              setMonth(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`)
            }}
          >
            →
          </button>
        </div>
        <div className="cal-head">
          {WEEK_HEAD.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
        <div className="cal-grid">
          {cells.map((day, index) => {
            if (!day) return <span key={`e-${index}`} className="cal-cell empty" />
            const items = state.prioritiesByDate[day] ?? []
            const done = items.filter((item) => item.done).length
            return (
              <button
                key={day}
                className={`cal-cell${day === selected ? ' on' : ''}${day === today ? ' today' : ''}`}
                onClick={() => openDay(day)}
              >
                <strong>{Number(day.slice(8))}</strong>
                <span>{items.length ? `${done}/${items.length}` : '·'}</span>
              </button>
            )
          })}
        </div>
      </div>

      <article className="now-card">
        <p className="eyebrow">{selected === today ? 'Hoy' : 'Otro día'}</p>
        <h2>{formatLong(selected)}</h2>
        <p>
          {missions.length === 0
            ? 'Este día todavía no tiene misiones.'
            : `${progress.done}/${progress.total} misiones · ${progress.pct}%`}
        </p>
      </article>

      <div className="card">
        <h2>Balance de la semana</h2>
        <div className="area-row">
          {AREAS.filter((item) => item.id !== 'personal').map((item) => {
            const count = missions.filter((row) => row.area === item.id).length
            return (
              <span key={item.id} className={count ? 'area-pill on' : 'area-pill'}>
                {item.label} · {count}
              </span>
            )
          })}
        </div>
        <p className="muted">Gimnasio cumplido {gymDone}/{state.gymWeeklyGoal} días. El gimnasio se marca como hábito.</p>
      </div>

      <DayBoard
        day={selected}
        missions={missions}
        onChange={(nextMissions) =>
          setState((prev) => ({
            ...prev,
            prioritiesByDate: { ...prev.prioritiesByDate, [selected]: nextMissions },
          }))
        }
      />

      <div className="card">
        <h2>Propósitos {state.year}</h2>
        {state.purposes.map((purpose) => {
          const climb = purposeBreakdown(state, purpose)
          const purposeTrack = inferTrack(purpose)
          return (
            <article key={purpose.id} className="purpose">
              <div className="row between">
                <strong>{purpose.title}</strong>
                <span className="rank purpose-rank">{climb.rank}</span>
              </div>
              <p className="muted">
                {daysUntil(purpose.targetDate)} días · {climb.title}
              </p>
              {purpose.why && <p className="muted">{purpose.why}</p>}
              <div className="rank-ladder">
                {PURPOSE_LADDER.map((item) => (
                  <span key={item.id} className={item.id === climb.rank ? 'on' : climb.score >= item.min ? 'done' : ''}>
                    {item.id}
                  </span>
                ))}
              </div>
              <div className="xp">
                <span style={{ width: `${climb.pct}%` }} />
              </div>
              <p className="muted">
                {climb.next
                  ? `${climb.current}/${climb.needed} marcas · faltan ${climb.remain} para rango ${climb.next}`
                  : 'Rango S alcanzado en este propósito.'}
              </p>
              <div className="mark-grid">
                <span>Actividades {climb.activities}</span>
                <span>Misiones {climb.missions}</span>
                <span>Extras {climb.extras}</span>
              </div>
              <p className="muted">{purposeHint(purposeTrack)}</p>
              <div className="row between">
                <span className="muted">{purpose.done ? 'Completado' : 'El rango sube solo con lo que marcas'}</span>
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
          )
        })}
        {!showPurposeForm ? (
          <button onClick={() => setShowPurposeForm(true)}>Nuevo propósito</button>
        ) : (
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
                    track,
                  },
                ],
              }))
              setTitle('')
              setWhy('')
              setShowPurposeForm(false)
            }}
          >
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nuevo propósito" />
            <input value={why} onChange={(e) => setWhy(e.target.value)} placeholder="Por qué te importa" />
            <div className="chips">
              {PURPOSE_TRACKS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={track === item.id ? 'chip on' : 'chip'}
                  onClick={() => setTrack(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button className="primary" type="submit">
              Guardar propósito
            </button>
          </form>
        )}
      </div>
    </section>
  )
}
