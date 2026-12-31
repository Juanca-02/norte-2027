import { useState } from 'react'
import { formatLong, greeting, todayKey, uid } from '../lib/dates'
import { dailyAllowance, money, streak } from '../lib/logic'
import { useStore } from '../store'
import type { Mood } from '../types'

const MOODS: { id: Mood; label: string }[] = [
  { id: 'great', label: 'Genial' },
  { id: 'good', label: 'Bien' },
  { id: 'ok', label: 'Normal' },
  { id: 'low', label: 'Cansado' },
  { id: 'bad', label: 'Mal' },
]

export function Today() {
  const { state, setState } = useStore()
  const today = todayKey()
  const [priority, setPriority] = useState('')
  const [agendaTitle, setAgendaTitle] = useState('')
  const [agendaTime, setAgendaTime] = useState('')
  const priorities = state.prioritiesByDate[today] ?? []
  const agenda = state.agenda.filter((item) => item.date === today).sort((a, b) => a.time.localeCompare(b.time))
  const nonNeg = state.habits.filter((habit) => habit.nonNegotiable)
  const allowance = dailyAllowance(state)
  const donePriorities = priorities.filter((item) => item.done).length

  const addPriority = () => {
    const title = priority.trim()
    if (!title || priorities.length >= 3) return
    setState((prev) => ({
      ...prev,
      prioritiesByDate: {
        ...prev.prioritiesByDate,
        [today]: [...(prev.prioritiesByDate[today] ?? []), { id: uid(), title, done: false, time: '' }],
      },
    }))
    setPriority('')
  }

  return (
    <section className="screen">
      <header className="hero">
        <p className="eyebrow">{formatLong(today)}</p>
        <h1>{greeting(state.name)}</h1>
        <p className="lead">Elige lo que sí importa hoy. El resto puede esperar.</p>
      </header>

      <div className="card">
        <div className="row between">
          <h2>Cómo te sientes</h2>
        </div>
        <div className="chips">
          {MOODS.map((mood) => (
            <button
              key={mood.id}
              className={state.moodByDate[today] === mood.id ? 'chip on' : 'chip'}
              onClick={() => setState((prev) => ({ ...prev, moodByDate: { ...prev.moodByDate, [today]: mood.id } }))}
            >
              {mood.label}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="row between">
          <h2>Las tres del día</h2>
          <span className="muted">
            {donePriorities}/{priorities.length || 3}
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
                        [today]: (prev.prioritiesByDate[today] ?? []).map((p) =>
                          p.id === item.id ? { ...p, done: !p.done } : p,
                        ),
                      },
                    }))
                  }
                />
                <span className={item.done ? 'done' : ''}>{item.title}</span>
              </label>
            </li>
          ))}
        </ul>
        {priorities.length < 3 && (
          <form
            className="inline"
            onSubmit={(e) => {
              e.preventDefault()
              addPriority()
            }}
          >
            <input value={priority} onChange={(e) => setPriority(e.target.value)} placeholder="Qué no puede faltar hoy" />
            <button type="submit">Sumar</button>
          </form>
        )}
      </div>

      {nonNeg.length > 0 && (
        <div className="card">
          <h2>No negociables</h2>
          <ul className="checks">
            {nonNeg.map((habit) => {
              const done = habit.logs.includes(today)
              return (
                <li key={habit.id}>
                  <label>
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={() =>
                        setState((prev) => ({
                          ...prev,
                          habits: prev.habits.map((item) =>
                            item.id === habit.id
                              ? {
                                  ...item,
                                  logs: done ? item.logs.filter((d) => d !== today) : [...item.logs, today],
                                }
                              : item,
                          ),
                        }))
                      }
                    />
                    <span className={done ? 'done' : ''}>{habit.name}</span>
                  </label>
                  <span className="muted">{streak(habit)} d</span>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <div className="card">
        <h2>Tu día</h2>
        <ul className="checks">
          {agenda.map((item) => (
            <li key={item.id}>
              <label>
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() =>
                    setState((prev) => ({
                      ...prev,
                      agenda: prev.agenda.map((row) => (row.id === item.id ? { ...row, done: !row.done } : row)),
                    }))
                  }
                />
                <span className={item.done ? 'done' : ''}>{item.title}</span>
              </label>
              <span className="muted">{item.time || '—'}</span>
            </li>
          ))}
        </ul>
        <form
          className="inline triple"
          onSubmit={(e) => {
            e.preventDefault()
            if (!agendaTitle.trim()) return
            setState((prev) => ({
              ...prev,
              agenda: [...prev.agenda, { id: uid(), date: today, time: agendaTime, title: agendaTitle.trim(), done: false }],
            }))
            setAgendaTitle('')
            setAgendaTime('')
          }}
        >
          <input type="time" value={agendaTime} onChange={(e) => setAgendaTime(e.target.value)} />
          <input value={agendaTitle} onChange={(e) => setAgendaTitle(e.target.value)} placeholder="Compromiso" />
          <button type="submit">Sumar</button>
        </form>
      </div>

      <div className="stats">
        <div className="stat">
          <span>Hoy puedes gastar</span>
          <strong>{allowance == null ? '—' : money(allowance)}</strong>
        </div>
        <div className="stat">
          <span>Propósitos activos</span>
          <strong>{state.purposes.filter((p) => !p.done).length}</strong>
        </div>
      </div>
    </section>
  )
}
