import { useState } from 'react'
import { DayBoard } from '../components/DayBoard'
import { AREAS } from '../lib/areas'
import { formatLong, greeting, todayKey, uid } from '../lib/dates'
import {
  dailyQuests,
  hunterStats,
  levelFromXp,
  RANK_LADDER,
  rankBreakdown,
  titleForRank,
  weightProgress,
  xpTotal,
} from '../lib/game'
import { nextOpenCerts } from '../lib/certs'
import { purposeBreakdown } from '../lib/purposes'
import { areasTouchedToday, dayProgress, gymSessionsThisWeek, nextAction, timedNudge, workProgress } from '../lib/logic'
import { useStore } from '../store'
import type { Energy } from '../types'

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
  const [closeNote, setCloseNote] = useState(ritual.note)
  const [showPending, setShowPending] = useState(false)
  const [showRank, setShowRank] = useState(false)
  const priorities = state.prioritiesByDate[today] ?? []
  const pending = priorities.filter((item) => !item.done).map((item) => `${item.time ? `${item.time} ` : ''}${item.title}`)
  const next = nextAction(state, today)
  const nudge = timedNudge(state)
  const touched = areasTouchedToday(state, today)
  const gymDone = gymSessionsThisWeek(state, today)
  const progress = dayProgress(state, today)
  const work = workProgress(state, today)
  const xp = xpTotal(state)
  const level = levelFromXp(xp)
  const climb = rankBreakdown(state)
  const rank = climb.rank
  const stats = hunterStats(state, today)
  const quests = dailyQuests(state, today)
  const body = weightProgress(state)
  const water = state.waterByDate[today] ?? 0
  const leftover = state.lists.find((list) => list.id === 'leftovers')
  const nextCert = nextOpenCerts(state.certs, state.activeCertByBrand).find(
    (cert) => state.activeCertByBrand[cert.brand] === cert.id,
  ) ?? nextOpenCerts(state.certs, state.activeCertByBrand)[0]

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
        if (mode === 'min' && habit.allowMin) minLogs.push(today)
        return { ...habit, logs, minLogs }
      }),
    }))
  }

  const addWater = () => {
    setState((prev) => {
      const count = (prev.waterByDate[today] ?? 0) + 1
      const waterHabit = prev.habits.find((habit) => habit.id === 'h-water')
      return {
        ...prev,
        waterByDate: { ...prev.waterByDate, [today]: count },
        habits: prev.habits.map((habit) => {
          if (habit.id !== waterHabit?.id) return habit
          const logs = habit.logs.filter((day) => day !== today)
          const minLogs = (habit.minLogs ?? []).filter((day) => day !== today)
          if (count >= prev.waterGoal) logs.push(today)
          else if (count > 0) minLogs.push(today)
          return { ...habit, logs, minLogs }
        }),
      }
    })
  }

  const closeDay = () => {
    setState((prev) => {
      const open = (prev.prioritiesByDate[today] ?? []).filter((item) => !item.done).map((item) => item.title)
      const closeHabit = prev.habits.find((habit) => habit.id === 'h-close')
      return {
        ...prev,
        ritualByDate: {
          ...prev.ritualByDate,
          [today]: { ...ritual, ...prev.ritualByDate[today], closed: true, note: closeNote.trim() },
        },
        habits: prev.habits.map((habit) =>
          habit.id === closeHabit?.id && !habit.logs.includes(today) ? { ...habit, logs: [...habit.logs, today] } : habit,
        ),
        lists: prev.lists.map((list) =>
          list.id === 'leftovers'
            ? {
                ...list,
                items: [
                  ...list.items,
                  ...open
                    .filter((text) => !list.items.some((item) => item.text === text && !item.done))
                    .map((text) => ({ id: uid(), text, done: false })),
                ],
              }
            : list,
        ),
      }
    })
  }

  return (
    <section className="screen">
      <header className="hero">
        <p className="eyebrow">{formatLong(today)}</p>
        <h1>{greeting(state.name)}</h1>
        <p className="lead">Una misión a la vez. El día se marca por bloques de hora.</p>
      </header>

      {rank !== state.seenRank && RANK_LADDER.findIndex((item) => item.id === rank) > RANK_LADDER.findIndex((item) => item.id === state.seenRank) && (
        <button
          className="levelup"
          onClick={() => setState((prev) => ({ ...prev, seenRank: rank, seenLevel: level }))}
        >
          Subiste a rango {rank} · {titleForRank(rank)}
        </button>
      )}

      {nudge && <p className="nudge">{nudge}</p>}

      <article className="now-card">
        <p className="eyebrow">Ahora</p>
        <h2>{next.title}</h2>
        <p>{next.hint}</p>
      </article>

      <article className="status">
        <div className="row between">
          <div>
            <p className="eyebrow">Sistema</p>
            <h2>
              {state.name} · Rango {rank}
            </h2>
            <p className="muted">
              {titleForRank(rank)} · Nv. {level}
            </p>
          </div>
          <div className="rank">{rank}</div>
        </div>
        <div className="rank-ladder">
          {RANK_LADDER.map((item) => (
            <span key={item.id} className={item.id === rank ? 'on' : climb.score >= item.min ? 'done' : ''}>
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
            : 'Rango S alcanzado. El marcaje sigue sumando detalle.'}
        </p>
        <div className="mark-grid">
          <span>Actividades {climb.activities}</span>
          <span>Misiones {climb.missions}</span>
          <span>Extras {climb.extras}</span>
        </div>
        <button className="ghost" onClick={() => setShowRank((value) => !value)}>
          {showRank ? 'Ocultar detalle del rango' : 'Ver cómo sube el rango'}
        </button>
        {showRank && (
          <div className="stack rank-detail">
            <p className="muted">El rango sube solo cuando marcas. No se elige a mano.</p>
            <p>Actividades: hábitos, gym y movimiento.</p>
            <p>Misiones: trabajo, universidad y personales del día.</p>
            <p>Extras: negocio, portales y cierre del día.</p>
            {RANK_LADDER.map((item) => (
              <p key={item.id} className="muted">
                {item.id} desde {item.min} marcas · {item.title}
              </p>
            ))}
          </div>
        )}
        <div className="statgrid">
          <span>FUE {stats.fuerza}</span>
          <span>VIT {stats.vitalidad}</span>
          <span>ENF {stats.enfoque}</span>
          <span>INT {stats.intelecto}</span>
          <span>CON {stats.constancia}</span>
        </div>
      </article>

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

      <div className="card">
        <div className="row between">
          <h2>Misiones diarias</h2>
          <span className="muted">
            {quests.filter((quest) => quest.done).length}/{quests.length}
          </span>
        </div>
        <div className="daily-grid">
          {quests.map((quest) => (
            <article key={quest.id} className={quest.done ? 'daily-quest done' : 'daily-quest'}>
              <p className="eyebrow">{quest.done ? 'Completada' : `+${quest.xp} XP`}</p>
              <strong>{quest.title}</strong>
            </article>
          ))}
        </div>
        <div className="row between water-row">
          <span>
            Agua {water}/{state.waterGoal}
          </span>
          <button className="primary" onClick={addWater}>
            +1 vaso
          </button>
        </div>
      </div>

      <DayBoard
        day={today}
        missions={priorities}
        onChange={(nextMissions) =>
          setState((prev) => ({
            ...prev,
            prioritiesByDate: { ...prev.prioritiesByDate, [today]: nextMissions },
          }))
        }
      />

      <div className="card">
        <div className="row between">
          <h2>Avance del día</h2>
          <strong>{progress.pct}%</strong>
        </div>
        <div className="xp">
          <span style={{ width: `${progress.pct}%` }} />
        </div>
        <p className="muted">
          Meta de un buen día: 75%. Trabajo {work.done}/{work.total || 0}. Gimnasio {gymDone}/{state.gymWeeklyGoal}.
        </p>
        <div className="area-row">
          {AREAS.filter((item) => item.id !== 'personal').map((item) => (
            <span key={item.id} className={touched[item.id] ? 'area-pill on' : 'area-pill'}>
              {item.label}
            </span>
          ))}
        </div>
        <p className="muted">
          Peso {body.current} lb · meta {body.target} lb · {body.pct}% del camino
        </p>
        {nextCert && (
          <p className="muted">
            {state.activeCertByBrand[nextCert.brand] === nextCert.id
              ? `Portal activo: ${nextCert.code} ${nextCert.name}`
              : `Siguiente portal abierto: ${nextCert.code} ${nextCert.name}`}
          </p>
        )}
        <div className="purpose-mini">
          {state.purposes.map((purpose) => {
            const climb = purposeBreakdown(state, purpose)
            return (
              <span key={purpose.id}>
                {climb.rank} · {purpose.title.split(' ').slice(0, 3).join(' ')}
              </span>
            )
          })}
        </div>
      </div>

      <div className="card stack">
        <h2>Primer paso</h2>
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
            placeholder="Ej. tomar agua y abrir el chat del equipo"
          />
          <button type="submit">Guardar</button>
        </form>
      </div>

      <div className="card">
        <div className="row between">
          <h2>Pendiente a la vista</h2>
          <button className="ghost" onClick={() => setShowPending((value) => !value)}>
            {showPending ? 'Ocultar' : `${pending.length} abiertas`}
          </button>
        </div>
        {showPending &&
          (pending.length === 0 ? (
            <p className="muted">Nada abierto por ahora.</p>
          ) : (
            <ul className="plain">
              {pending.slice(0, 8).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ))}
        {leftover && leftover.items.some((item) => !item.done) && (
          <p className="muted">
            De días anteriores: {leftover.items.filter((item) => !item.done).length} en “Lo que no se completó”.
          </p>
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
                    {full || min ? 'Hecho hoy · ' : ''}
                    meta semanal {habit.weeklyTarget}
                  </p>
                </div>
                <div className="chips">
                  <button className={full ? 'chip on' : 'chip'} onClick={() => markHabit(habit.id, full ? 'clear' : 'full')}>
                    Hecho
                  </button>
                  {habit.allowMin && (
                    <button className={min ? 'chip on' : 'chip'} onClick={() => markHabit(habit.id, min ? 'clear' : 'min')}>
                      Mínimo
                    </button>
                  )}
                </div>
              </div>
            )
          })}
      </div>

      <div className="card stack">
        <h2>Cerrar el día</h2>
        <p className="muted">
          Cerrar el día es un corte de 2 minutos: miras qué sí avanzó, pasas lo incompleto a una lista y dejas el primer
          paso de mañana. Así no cargas todo en la cabeza al despertar.
        </p>
        <p className="muted">
          Hoy vas en {progress.pct}%. {progress.pct >= 75 ? 'Ya llegaste al 75%.' : 'Todavía puedes marcar lo que sí salió.'}
        </p>
        <textarea
          rows={3}
          value={closeNote}
          onChange={(e) => setCloseNote(e.target.value)}
          placeholder="Mañana empiezo por..."
        />
        <button className="primary" onClick={closeDay}>
          {ritual.closed ? 'Día cerrado' : 'Cerrar el día'}
        </button>
      </div>
    </section>
  )
}
