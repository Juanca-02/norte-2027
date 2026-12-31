import { useState } from 'react'
import { AREAS, areaLabel } from '../lib/areas'
import { addDays, todayKey, uid } from '../lib/dates'
import { missedYesterday, weekCount } from '../lib/logic'
import { useStore } from '../store'
import type { LifeArea } from '../types'

export function Habits() {
  const { state, setState } = useStore()
  const today = todayKey()
  const [name, setName] = useState('')
  const [minAction, setMinAction] = useState('')
  const [area, setArea] = useState<LifeArea>('personal')
  const [editing, setEditing] = useState(false)
  const lastWeek = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))

  const mark = (id: string, mode: 'full' | 'min' | 'clear') => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((habit) => {
        if (habit.id !== id) return habit
        const logs = habit.logs.filter((day) => day !== today)
        const minLogs = (habit.minLogs ?? []).filter((day) => day !== today)
        if (mode === 'full') logs.push(today)
        if (mode === 'min' && habit.allowMin) minLogs.push(today)
        return { ...habit, logs, minLogs }
      }),
    }))
  }

  return (
    <section className="screen">
      <header className="hero">
        <p className="eyebrow">Hábitos</p>
        <h1>Constancia, no perfección</h1>
        <p className="lead">La meta es la semana. El gimnasio se cumple completo. El agua y el estudio sí tienen versión corta.</p>
        <button className="ghost" onClick={() => setEditing((value) => !value)}>
          {editing ? 'Terminar edición' : 'Editar hábitos'}
        </button>
      </header>

      <article className="card">
        <h2>Sueño</h2>
        <p className="muted">
          Despiertas a las {state.wakeTime}. Para dormir 6 horas y media, la meta es intentar dormir a las {state.sleepTarget}.
          Como te cuesta conciliar el sueño, prepara la noche a las {state.bedtimePrep}.
        </p>
      </article>

      {state.habits.map((habit) => {
        const full = habit.logs.includes(today)
        const min = (habit.minLogs ?? []).includes(today)
        return (
          <article key={habit.id} className="card">
            <div className="row between">
              <div>
                <h2>{habit.name}</h2>
                <p className="muted">
                  {areaLabel(habit.area)} · {weekCount(habit)}/{habit.weeklyTarget} esta semana
                </p>
              </div>
            </div>
            <p className="muted">{habit.allowMin ? `Mínimo: ${habit.minAction}` : habit.minAction}</p>
            {missedYesterday(habit) && (
              <p className="nudge">
                Ayer no salió. Hoy retomas sin compensar de golpe
                {habit.allowMin ? ': haz al menos el mínimo.' : '.'}
              </p>
            )}
            <div className="dots">
              {lastWeek.map((day) => (
                <span
                  key={day}
                  className={habit.logs.includes(day) ? 'dot on' : habit.minLogs?.includes(day) ? 'dot min' : 'dot'}
                  title={day}
                />
              ))}
            </div>
            <div className="chips">
              <button className={full ? 'chip on' : 'chip'} onClick={() => mark(habit.id, full ? 'clear' : 'full')}>
                Hecho
              </button>
              {habit.allowMin && (
                <button className={min ? 'chip on' : 'chip'} onClick={() => mark(habit.id, min ? 'clear' : 'min')}>
                  Versión corta
                </button>
              )}
            </div>
            {editing && (
              <div className="row between">
                <button
                  className="ghost"
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      habits: prev.habits.map((item) =>
                        item.id === habit.id ? { ...item, nonNegotiable: !item.nonNegotiable } : item,
                      ),
                    }))
                  }
                >
                  {habit.nonNegotiable ? 'Quitar de hábitos base' : 'Hacer hábito base'}
                </button>
                <button
                  className="ghost"
                  onClick={() => setState((prev) => ({ ...prev, habits: prev.habits.filter((item) => item.id !== habit.id) }))}
                >
                  Borrar
                </button>
              </div>
            )}
          </article>
        )
      })}

      {editing && (
      <form
        className="card stack"
        onSubmit={(e) => {
          e.preventDefault()
          if (!name.trim()) return
          setState((prev) => ({
            ...prev,
            habits: [
              ...prev.habits,
              {
                id: uid(),
                name: name.trim(),
                minAction: minAction.trim() || 'Versión corta: 5 minutos',
                weeklyTarget: 4,
                area,
                nonNegotiable: false,
                allowMin: true,
                logs: [],
                minLogs: [],
              },
            ],
          }))
          setName('')
          setMinAction('')
        }}
      >
        <h2>Nuevo hábito</h2>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Vaciar la cabeza" />
        <input
          value={minAction}
          onChange={(e) => setMinAction(e.target.value)}
          placeholder="Versión corta para días difíciles"
        />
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
        <button className="primary" type="submit">
          Crear hábito
        </button>
      </form>
      )}
    </section>
  )
}
