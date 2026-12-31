import { useState } from 'react'
import { todayKey, uid } from '../lib/dates'
import { weightProgress } from '../lib/game'
import { gymSessionsThisWeek } from '../lib/logic'
import { useStore } from '../store'

export function Health() {
  const { state, setState } = useStore()
  const today = todayKey()
  const [meal, setMeal] = useState('')
  const [lb, setLb] = useState('')
  const [mins, setMins] = useState('')
  const [exercise, setExercise] = useState('')
  const [liftLb, setLiftLb] = useState('')
  const [sets, setSets] = useState('')
  const [reps, setReps] = useState('')
  const [notes, setNotes] = useState('')
  const moved =
    state.moves.filter((item) => item.date === today).reduce((sum, item) => sum + item.minutes, 0) +
    state.workouts.filter((item) => item.date === today).reduce((sum, item) => sum + item.minutes, 0)
  const body = weightProgress(state)
  const todayWorkout = state.workouts.find((item) => item.date === today)

  return (
    <>
      <header className="hero compact">
        <h1>Salud</h1>
        <p className="lead">
          Registro de gym, peso, comida y cargas. Esto organiza tu avance; no reemplaza a un médico ni a un nutricionista.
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
          <span>Peso actual</span>
          <strong>{body.current} lb</strong>
        </div>
        <div className="stat">
          <span>Meta</span>
          <strong>{body.target} lb</strong>
        </div>
      </div>
      <div className="card">
        <div className="row between">
          <span>
            De {body.start} lb a {body.target} lb
          </span>
          <strong>{body.pct}%</strong>
        </div>
        <div className="xp">
          <span style={{ width: `${body.pct}%` }} />
        </div>
      </div>
      <p className="muted">Lunes a viernes el gym es de 17:30 a 19:00, 90 minutos. El fin de semana es descanso o movimiento ligero.</p>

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
        <input value={meal} onChange={(e) => setMeal(e.target.value)} placeholder="Almuerzo: pollo con verduras" />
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
          const value = Number(lb)
          if (!value) return
          setState((prev) => ({ ...prev, weights: [...prev.weights, { id: uid(), date: today, lb: value }] }))
          setLb('')
        }}
      >
        <input inputMode="decimal" value={lb} onChange={(e) => setLb(e.target.value)} placeholder="Peso en lb" />
        <button type="submit">Guardar</button>
      </form>
      <ul className="plain card">
        {state.weights
          .slice()
          .reverse()
          .slice(0, 8)
          .map((item) => (
            <li key={item.id}>
              <span>{item.date}</span>
              <strong>{item.lb} lb</strong>
            </li>
          ))}
      </ul>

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
        <input inputMode="numeric" value={mins} onChange={(e) => setMins(e.target.value)} placeholder="Minutos extra" />
        <button type="submit">Moverme</button>
      </form>

      <form
        className="card stack"
        onSubmit={(e) => {
          e.preventDefault()
          const weightLb = Number(liftLb)
          if (!exercise.trim() || !weightLb) return
          const lift = {
            id: uid(),
            exercise: exercise.trim(),
            weightLb,
            sets: Number(sets) || 1,
            reps: Number(reps) || 1,
          }
          setState((prev) => {
            const existing = prev.workouts.find((item) => item.date === today)
            const workouts = existing
              ? prev.workouts.map((item) =>
                  item.date === today ? { ...item, lifts: [...item.lifts, lift], notes: notes.trim() || item.notes } : item,
                )
              : [
                  ...prev.workouts,
                  { id: uid(), date: today, minutes: 90, notes: notes.trim(), lifts: [lift] },
                ]
            const gym = prev.habits.find((habit) => habit.id === 'h-gym')
            return {
              ...prev,
              workouts,
              habits: prev.habits.map((habit) =>
                habit.id === gym?.id && !habit.logs.includes(today) ? { ...habit, logs: [...habit.logs, today] } : habit,
              ),
            }
          })
          setExercise('')
          setLiftLb('')
          setSets('')
          setReps('')
        }}
      >
        <h2>Carga del entrenamiento</h2>
        <input value={exercise} onChange={(e) => setExercise(e.target.value)} placeholder="Ejercicio" />
        <div className="inline">
          <input inputMode="decimal" value={liftLb} onChange={(e) => setLiftLb(e.target.value)} placeholder="lb" />
          <input inputMode="numeric" value={sets} onChange={(e) => setSets(e.target.value)} placeholder="Series" />
          <input inputMode="numeric" value={reps} onChange={(e) => setReps(e.target.value)} placeholder="Reps" />
        </div>
        <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notas del día: energía, molestias, extras" />
        <button className="primary" type="submit">
          Guardar carga
        </button>
      </form>
      {todayWorkout && (
        <ul className="plain card">
          {todayWorkout.lifts.map((lift) => (
            <li key={lift.id}>
              <span>
                {lift.exercise} · {lift.sets}x{lift.reps}
              </span>
              <strong>{lift.weightLb} lb</strong>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
