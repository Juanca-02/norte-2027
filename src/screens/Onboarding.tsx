import { useState } from 'react'
import { uid } from '../lib/dates'
import { useStore } from '../store'
import type { Habit, Purpose } from '../types'

export function Onboarding() {
  const { setState } = useStore()
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [purposeText, setPurposeText] = useState('')
  const [habitText, setHabitText] = useState('')
  const [budget, setBudget] = useState('')

  const finish = () => {
    const purposes: Purpose[] = purposeText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 7)
      .map((title) => ({
        id: uid(),
        title,
        why: '',
        targetDate: '2027-12-31',
        progress: 0,
        notes: '',
        done: false,
      }))

    const habits: Habit[] = habitText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 8)
      .map((nameLine, index) => ({
        id: uid(),
        name: nameLine,
        nonNegotiable: index < 3,
        logs: [],
      }))

    setState((prev) => ({
      ...prev,
      onboarded: true,
      name: name.trim() || 'Juan',
      purposes,
      habits,
      monthlyBudget: Number(budget) || 0,
    }))
  }

  return (
    <div className="onboard">
      <p className="eyebrow">Norte 2027</p>
      {step === 0 && (
        <>
          <h1>Tu año, con rumbo.</h1>
          <p className="lead">
            El día, los hábitos y los propósitos de 2027, en una app que puedes dejar instalada en el teléfono.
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
          <h1>Tus propósitos 2027</h1>
          <p className="lead">Uno por línea. Mejor pocos y claros.</p>
          <textarea
            rows={6}
            value={purposeText}
            onChange={(e) => setPurposeText(e.target.value)}
            placeholder={'Terminar un proyecto propio\nAhorrar un fondo de emergencia\nMoverme 4 veces por semana'}
          />
          <button className="primary" onClick={() => setStep(3)}>
            Continuar
          </button>
        </>
      )}
      {step === 3 && (
        <>
          <h1>Hábitos que sostienen el año</h1>
          <p className="lead">Los primeros tres quedan como no negociables.</p>
          <textarea
            rows={6}
            value={habitText}
            onChange={(e) => setHabitText(e.target.value)}
            placeholder={'Caminar 30 minutos\nLeer 20 minutos\nRevisar el día en la noche'}
          />
          <button className="primary" onClick={() => setStep(4)}>
            Continuar
          </button>
        </>
      )}
      {step === 4 && (
        <>
          <h1>¿Cuánto quieres gastar al mes?</h1>
          <p className="lead">Opcional. Lo usamos para decirte cuánto te queda por día.</p>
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
