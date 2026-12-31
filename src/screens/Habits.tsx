import { useState } from 'react'
import { addDays, todayKey, uid } from '../lib/dates'
import { streak } from '../lib/logic'
import { useStore } from '../store'

export function Habits() {
  const { state, setState } = useStore()
  const today = todayKey()
  const [name, setName] = useState('')
  const lastWeek = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))

  return (
    <section className="screen">
      <header className="hero">
        <p className="eyebrow">Hábitos</p>
        <h1>Un día a la vez</h1>
        <p className="lead">Marca, suma racha y sigue. Si un día se cae, al otro continúas.</p>
      </header>

      {state.habits.map((habit) => {
        const done = habit.logs.includes(today)
        return (
          <article key={habit.id} className="card">
            <div className="row between">
              <div>
                <h2>{habit.name}</h2>
                <p className="muted">
                  Racha {streak(habit)} · {habit.nonNegotiable ? 'No negociable' : 'Hábito'}
                </p>
              </div>
              <button
                className={done ? 'primary' : ''}
                onClick={() =>
                  setState((prev) => ({
                    ...prev,
                    habits: prev.habits.map((item) =>
                      item.id === habit.id
                        ? { ...item, logs: done ? item.logs.filter((d) => d !== today) : [...item.logs, today] }
                        : item,
                    ),
                  }))
                }
              >
                {done ? 'Hecho' : 'Marcar'}
              </button>
            </div>
            <div className="dots">
              {lastWeek.map((day) => (
                <span key={day} className={habit.logs.includes(day) ? 'dot on' : 'dot'} title={day} />
              ))}
            </div>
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
                {habit.nonNegotiable ? 'Quitar de no negociables' : 'Hacer no negociable'}
              </button>
              <button
                className="ghost"
                onClick={() => setState((prev) => ({ ...prev, habits: prev.habits.filter((item) => item.id !== habit.id) }))}
              >
                Borrar
              </button>
            </div>
          </article>
        )
      })}

      <form
        className="card stack"
        onSubmit={(e) => {
          e.preventDefault()
          if (!name.trim()) return
          setState((prev) => ({
            ...prev,
            habits: [...prev.habits, { id: uid(), name: name.trim(), nonNegotiable: false, logs: [] }],
          }))
          setName('')
        }}
      >
        <h2>Nuevo hábito</h2>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Leer 20 minutos" />
        <button className="primary" type="submit">
          Crear hábito
        </button>
      </form>
    </section>
  )
}
