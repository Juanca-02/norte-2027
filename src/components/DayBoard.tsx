import { useState } from 'react'
import { AREAS, areaLabel } from '../lib/areas'
import { hourOf, todayKey, uid } from '../lib/dates'
import type { LifeArea, Priority } from '../types'

const HOURS = Array.from({ length: 18 }, (_, i) => i + 5)
const WORK_HOURS = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00']

function linesFrom(raw: string): string[] {
  return raw
    .split('\n')
    .map((line) => line.replace(/^[-*•]\s*/, '').replace(/^\d+[.)]\s*/, '').trim())
    .filter(Boolean)
}

export function DayBoard({
  day,
  missions,
  onChange,
}: {
  day: string
  missions: Priority[]
  onChange: (next: Priority[]) => void
}) {
  const [title, setTitle] = useState('')
  const [time, setTime] = useState('')
  const [area, setArea] = useState<LifeArea>('trabajo')
  const [workText, setWorkText] = useState('')
  const [workTime, setWorkTime] = useState('08:00')
  const [hoursOpen, setHoursOpen] = useState(false)
  const isToday = day === todayKey()
  const [currentHour] = useState(() => new Date().getHours())
  const inDayHours = currentHour >= 5 && currentHour <= 22
  const currentStamp = inDayHours ? `${String(currentHour).padStart(2, '0')}:00` : ''
  const currentItems = inDayHours
    ? missions.filter((item) => hourOf(item.time) === currentHour)
    : missions.filter((item) => !item.time)
  const openCount = missions.filter((item) => !item.done).length

  const addMany = (raw: string, nextTime: string, nextArea: LifeArea) => {
    const lines = linesFrom(raw)
    if (lines.length === 0) return
    onChange([
      ...missions,
      ...lines.map((line) => ({ id: uid(), title: line, done: false, time: nextTime, area: nextArea })),
    ])
  }

  const toggle = (id: string) =>
    onChange(missions.map((item) => (item.id === id ? { ...item, done: !item.done } : item)))

  const pasteWork = async () => {
    try {
      const text = await navigator.clipboard.readText()
      if (text.trim()) setWorkText(text)
    } catch {
      setWorkText((value) => value)
    }
  }

  return (
    <div className="stack">
      <div className="card stack work-capture">
        <h2>Trabajo: correo o pendiente</h2>
        <p className="muted">Pega el correo o las notas. Cada línea se vuelve una misión y cae en la hora que elijas.</p>
        <textarea
          rows={3}
          value={workText}
          onChange={(e) => setWorkText(e.target.value)}
          placeholder={'Responder correo de coordinación\nRevisar pendiente de actividades'}
        />
        <div className="chips">
          <button type="button" className={workTime === '' ? 'chip on' : 'chip'} onClick={() => setWorkTime('')}>
            Sin hora
          </button>
          {WORK_HOURS.map((hour) => (
            <button
              key={hour}
              type="button"
              className={workTime === hour ? 'chip on' : 'chip'}
              onClick={() => setWorkTime(hour)}
            >
              {hour.slice(0, 2)}
            </button>
          ))}
        </div>
        <div className="row">
          <button type="button" onClick={pasteWork}>
            Pegar
          </button>
          <button
            className="primary"
            type="button"
            onClick={() => {
              addMany(workText, workTime, 'trabajo')
              setWorkText('')
            }}
          >
            Pasar a misiones
          </button>
        </div>
      </div>

      <div className="card">
        <button
          type="button"
          className="fold-head"
          aria-expanded={hoursOpen}
          onClick={() => setHoursOpen((value) => !value)}
        >
          <span>
            <strong>Bloques de hora</strong>
            <small>
              {missions.filter((item) => item.done).length}/{missions.length} · {openCount} abiertas
              {isToday ? ` · ahora ${currentStamp || 'sin hora'}` : ''}
            </small>
          </span>
          <span className="fold-caret">{hoursOpen ? 'Ocultar' : 'Abrir'}</span>
        </button>
        <p className="muted">
          {hoursOpen
            ? 'Toca una misión para marcarla. Toca la hora para dejar lista una nueva.'
            : 'Abre el menú para ver todas las horas del día.'}
        </p>

        {!hoursOpen && isToday && (
          <HourSlot
            label={currentStamp || 'Sin hora'}
            active
            selected={time === currentStamp}
            items={currentItems}
            compact={currentItems.length === 0}
            onToggle={toggle}
            onPick={() => {
              setHoursOpen(true)
              setTime(currentStamp)
            }}
          />
        )}

        {hoursOpen && (
          <>
            <HourSlot
              label="Sin hora"
              active={false}
              selected={time === ''}
              items={missions.filter((item) => !item.time)}
              onToggle={toggle}
              onPick={() => setTime('')}
            />

            {HOURS.map((hour) => {
              const stamp = `${String(hour).padStart(2, '0')}:00`
              const items = missions.filter((item) => hourOf(item.time) === hour)
              return (
                <HourSlot
                  key={hour}
                  label={stamp}
                  active={isToday && hour === currentHour}
                  selected={time === stamp}
                  items={items}
                  compact={items.length === 0}
                  onToggle={toggle}
                  onPick={() => {
                    setTime(stamp)
                    if (!workTime) setWorkTime(stamp)
                  }}
                />
              )
            })}
          </>
        )}
      </div>

      <form
        className="card stack"
        onSubmit={(e) => {
          e.preventDefault()
          if (!title.trim()) return
          addMany(title, time, area)
          setTitle('')
        }}
      >
        <h2>Nueva misión{time ? ` · ${time}` : ''}</h2>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Qué hay que hacer" />
        <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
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
          Sumar al día
        </button>
      </form>
    </div>
  )
}

function HourSlot({
  label,
  active,
  selected,
  items,
  compact,
  onToggle,
  onPick,
}: {
  label: string
  active: boolean
  selected: boolean
  items: Priority[]
  compact?: boolean
  onToggle: (id: string) => void
  onPick: () => void
}) {
  return (
    <section className={`hour-slot${active ? ' on' : ''}${selected ? ' pick' : ''}${compact ? ' compact' : ''}`}>
      <button className="hour-label" onClick={onPick}>
        {label}
      </button>
      <div className="hour-items">
        {!compact && items.length === 0 && <p className="muted">Hora actual. Toca para poner una misión aquí.</p>}
        {items.map((item) => (
          <button key={item.id} className={item.done ? 'mission done' : 'mission'} onClick={() => onToggle(item.id)}>
            <strong>{item.title}</strong>
            <span>
              {item.time || 'Libre'} · {areaLabel(item.area)}
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
