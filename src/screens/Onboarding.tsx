import { useState } from 'react'
import { uid } from '../lib/dates'
import { defaultHabits } from '../lib/storage'
import { useStore } from '../store'
import type { Habit, Purpose } from '../types'

export function Onboarding() {
  const { setState } = useStore()
  const [step, setStep] = useState(0)
  const [name, setName] = useState('Juan')
  const [gymGoal, setGymGoal] = useState('3')
  const [purposeText, setPurposeText] = useState(
    'Sostener trabajo y universidad sin quemarme\nIr al gimnasio 3 veces por semana\nAdelgazar con constancia, sin extremos',
  )
  const [habitText, setHabitText] = useState('')
  const [budget, setBudget] = useState('')

  const finish = () => {
    const purposes: Purpose[] = purposeText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 5)
      .map((title) => ({
        id: uid(),
        title,
        why: '',
        targetDate: '2027-12-31',
        progress: 0,
        notes: '',
        done: false,
      }))

    const customHabits: Habit[] = habitText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 4)
      .map((nameLine) => ({
        id: uid(),
        name: nameLine,
        minAction: 'Versión corta: 5 minutos',
        weeklyTarget: 4,
        area: 'personal' as const,
        nonNegotiable: false,
        logs: [],
        minLogs: [],
      }))

    const habits = [...defaultHabits(), ...customHabits]
    const goal = Number(gymGoal) || 3
    habits[0] = { ...habits[0], weeklyTarget: goal }

    setState((prev) => ({
      ...prev,
      onboarded: true,
      name: name.trim() || 'Juan',
      purposes,
      habits,
      gymWeeklyGoal: goal,
      monthlyBudget: Number(budget) || 0,
    }))
  }

  return (
    <div className="onboard">
      <p className="eyebrow">Norte 2027</p>
      {step === 0 && (
        <>
          <h1>Un paso. Luego el siguiente.</h1>
          <p className="lead">
            Para días con muchas cosas: trabajo, universidad, extras y gimnasio. Pocos hábitos, versión corta cuando la
            energía baja, y un solo siguiente paso.
          </p>
          <button className="primary" onClick={() => setStep(1)}>
            Empezar
          </button>
        </>
      )}
      {step === 1 && (
        <>
          <h1>¿Cómo te llamo?</h1>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Tu nombre" />
          <button className="primary" onClick={() => setStep(2)}>
            Continuar
          </button>
        </>
      )}
      {step === 2 && (
        <>
          <h1>Tus propósitos</h1>
          <p className="lead">Pocos y claros. Puedes editarlos.</p>
          <textarea rows={6} value={purposeText} onChange={(e) => setPurposeText(e.target.value)} />
          <label className="stack">
            Días de gimnasio por semana
            <input inputMode="numeric" value={gymGoal} onChange={(e) => setGymGoal(e.target.value)} />
          </label>
          <button className="primary" onClick={() => setStep(3)}>
            Continuar
          </button>
        </>
      )}
      {step === 3 && (
        <>
          <h1>Hábitos extra, si quieres</h1>
          <p className="lead">
            Ya dejé 4 hábitos base: gym, comida, cerrar el día y sueño. Aquí puedes sumar otros, uno por línea.
          </p>
          <textarea
            rows={5}
            value={habitText}
            onChange={(e) => setHabitText(e.target.value)}
            placeholder="Opcional"
          />
          <button className="primary" onClick={() => setStep(4)}>
            Continuar
          </button>
        </>
      )}
      {step === 4 && (
        <>
          <h1>Presupuesto, si te sirve</h1>
          <p className="lead">Opcional. No es el centro de esta versión.</p>
          <input
            inputMode="decimal"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            placeholder="Ej. 8000"
          />
          <button className="primary" onClick={finish}>
            Entrar a Norte
          </button>
        </>
      )}
    </div>
  )
}
