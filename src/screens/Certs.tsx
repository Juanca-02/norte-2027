import { useState } from 'react'
import { brandProgress, CERT_BRANDS, certStatus } from '../lib/certs'
import { uid } from '../lib/dates'
import { useStore } from '../store'
import type { Cert, CustomDoor } from '../types'

export function Certs() {
  const { state, setState } = useStore()
  const [doorId, setDoorId] = useState<string>('fortinet')
  const [extraCode, setExtraCode] = useState('')
  const [extraName, setExtraName] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [newDoor, setNewDoor] = useState('')
  const [newStep, setNewStep] = useState('')
  const [showDoorForm, setShowDoorForm] = useState(false)

  const custom = (state.customDoors ?? []).find((door) => door.id === doorId)
  const brand = CERT_BRANDS.find((item) => item.id === doorId)
  const list = brand ? state.certs.filter((cert) => cert.brand === brand.id) : []
  const progress = brand ? brandProgress(state.certs, brand.id) : { earned: 0, total: 0 }
  const activeId = brand ? state.activeCertByBrand[brand.id] : undefined
  const active = list.find((cert) => cert.id === activeId && !cert.earned)
  const steps = list
  const customDone = custom?.steps.filter((step) => step.done).length ?? 0
  const currentCustom = custom?.steps.find((step) => !step.done)

  const choose = (id: string) => {
    if (!brand) return
    setState((prev) => ({
      ...prev,
      activeCertByBrand: { ...prev.activeCertByBrand, [brand.id]: id },
    }))
  }

  const finish = (id: string) => {
    if (!brand) return
    setState((prev) => {
      const nextActive = { ...prev.activeCertByBrand }
      if (nextActive[brand.id] === id) delete nextActive[brand.id]
      return {
        ...prev,
        activeCertByBrand: nextActive,
        certs: prev.certs.map((cert) => (cert.id === id ? { ...cert, earned: true } : cert)),
      }
    })
  }

  return (
    <section className="screen">
      <header className="hero">
        <p className="eyebrow">Portales</p>
        <h1>Portales de incursión</h1>
        <p className="lead">
          Entra a un portal de certificación o abre uno propio. Cada paso terminado abre el siguiente de la incursión.
        </p>
      </header>

      <div className="portal-grid">
        {CERT_BRANDS.map((item) => {
          const stats = brandProgress(state.certs, item.id)
          const cleared = stats.total > 0 && stats.earned === stats.total
          return (
            <button
              key={item.id}
              className={doorId === item.id ? 'portal on' : 'portal'}
              onClick={() => setDoorId(item.id)}
            >
              <span className="portal-rank">{cleared ? 'OK' : `${stats.earned}/${stats.total}`}</span>
              <strong>{item.name}</strong>
              <span>{cleared ? 'Portal cerrado' : 'Incursión abierta'}</span>
            </button>
          )
        })}
        {(state.customDoors ?? []).map((door) => {
          const done = door.steps.filter((step) => step.done).length
          const cleared = door.steps.length > 0 && done === door.steps.length
          return (
            <button
              key={door.id}
              className={doorId === door.id ? 'portal on' : 'portal'}
              onClick={() => setDoorId(door.id)}
            >
              <span className="portal-rank">{cleared ? 'OK' : `${done}/${door.steps.length || 0}`}</span>
              <strong>{door.name}</strong>
              <span>{cleared ? 'Portal cerrado' : 'Incursión propia'}</span>
            </button>
          )
        })}
      </div>

      {!showDoorForm ? (
        <button onClick={() => setShowDoorForm(true)}>Abrir un portal propio</button>
      ) : (
        <form
          className="card stack"
          onSubmit={(e) => {
            e.preventDefault()
            if (!newDoor.trim()) return
            const door: CustomDoor = { id: `door-${uid()}`, name: newDoor.trim(), steps: [] }
            setState((prev) => ({ ...prev, customDoors: [...(prev.customDoors ?? []), door] }))
            setDoorId(door.id)
            setNewDoor('')
            setShowDoorForm(false)
          }}
        >
          <h2>Nuevo portal</h2>
          <input value={newDoor} onChange={(e) => setNewDoor(e.target.value)} placeholder="Ej. LabSTA, examen, curso" />
          <button className="primary" type="submit">
            Guardar portal
          </button>
        </form>
      )}

      {brand && (
        <>
          <article className="status">
            <p className="eyebrow">{brand.name}</p>
            <h2>{active ? `${active.code} ${active.name}` : 'Elige el paso de la incursión'}</h2>
            <p className="muted">
              {active
                ? 'Este es el único paso abierto de este portal. Al finalizarlo se abre el siguiente.'
                : 'Toca Elegir en la certificación o en la opción que vas a tomar.'}
            </p>
          </article>

          <div className="card">
            <div className="row between">
              <h2>{brand.name}</h2>
              <span className="muted">
                {progress.earned}/{progress.total}
              </span>
            </div>
            <div className="quest-path">
              {steps.map((cert) => {
                const status = certStatus(cert, state.certs, state.activeCertByBrand)
                return (
                  <article key={cert.id} className={`quest-node ${status}`}>
                    <div className="quest-rank">
                      {status === 'earned' ? 'OK' : status === 'active' ? '▶' : status === 'open' ? '◇' : '■'}
                    </div>
                    <div>
                      <strong>
                        {cert.code} · {cert.name}
                      </strong>
                      <p className="muted">
                        {status === 'earned' && 'Paso finalizado'}
                        {status === 'active' && 'Paso activo'}
                        {status === 'open' && 'Disponible para elegir'}
                        {status === 'blocked' && `Bloqueado hasta terminar ${active?.code ?? 'el paso activo'}`}
                        {status === 'locked' && 'Portal cerrado. Se abre al terminar el requisito.'}
                      </p>
                    </div>
                    {status === 'open' && (
                      <button className="chip" onClick={() => choose(cert.id)}>
                        Elegir
                      </button>
                    )}
                    {status === 'active' && (
                      <button className="chip on" onClick={() => finish(cert.id)}>
                        Finalizada
                      </button>
                    )}
                  </article>
                )
              })}
            </div>
            {!showAdd ? (
              <button onClick={() => setShowAdd(true)}>Agregar otra opción a este portal</button>
            ) : (
              <form
                className="stack"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!extraName.trim()) return
                  const customCert: Cert = {
                    id: `custom-${uid()}`,
                    brand: brand.id,
                    code: extraCode.trim() || 'Extra',
                    name: extraName.trim(),
                    level: 'Extra',
                    requires: [],
                    requiresAny: [],
                    earned: false,
                    notes: '',
                  }
                  setState((prev) => ({ ...prev, certs: [...prev.certs, customCert] }))
                  setExtraCode('')
                  setExtraName('')
                  setShowAdd(false)
                }}
              >
                <input value={extraCode} onChange={(e) => setExtraCode(e.target.value)} placeholder="Código, ej. NSE 5" />
                <input value={extraName} onChange={(e) => setExtraName(e.target.value)} placeholder="Nombre de la opción" />
                <button className="primary" type="submit">
                  Guardar opción
                </button>
              </form>
            )}
          </div>
        </>
      )}

      {custom && (
        <>
          <article className="status">
            <p className="eyebrow">Portal propio</p>
            <h2>{custom.name}</h2>
            <p className="muted">
              {currentCustom ? `Paso actual: ${currentCustom.title}` : custom.steps.length ? 'Todos los pasos están hechos.' : 'Agrega el primer paso.'}
            </p>
          </article>
          <div className="card">
            <div className="row between">
              <h2>Pasos</h2>
              <span className="muted">
                {customDone}/{custom.steps.length}
              </span>
            </div>
            <div className="quest-path">
              {custom.steps.map((step, index) => {
                const locked = custom.steps.slice(0, index).some((item) => !item.done)
                const status = step.done ? 'earned' : locked ? 'locked' : 'active'
                return (
                  <article key={step.id} className={`quest-node ${status}`}>
                    <div className="quest-rank">{step.done ? 'OK' : locked ? '■' : '▶'}</div>
                    <div>
                      <strong>{step.title}</strong>
                      <p className="muted">
                        {step.done ? 'Paso finalizado' : locked ? 'Se abre al terminar el paso anterior' : 'Paso actual'}
                      </p>
                    </div>
                    {!step.done && !locked && (
                      <button
                        className="chip on"
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            customDoors: (prev.customDoors ?? []).map((door) =>
                              door.id === custom.id
                                ? {
                                    ...door,
                                    steps: door.steps.map((item) => (item.id === step.id ? { ...item, done: true } : item)),
                                  }
                                : door,
                            ),
                          }))
                        }
                      >
                        Hecho
                      </button>
                    )}
                  </article>
                )
              })}
            </div>
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault()
                if (!newStep.trim()) return
                setState((prev) => ({
                  ...prev,
                  customDoors: (prev.customDoors ?? []).map((door) =>
                    door.id === custom.id
                      ? { ...door, steps: [...door.steps, { id: uid(), title: newStep.trim(), done: false }] }
                      : door,
                  ),
                }))
                setNewStep('')
              }}
            >
              <input value={newStep} onChange={(e) => setNewStep(e.target.value)} placeholder="Nuevo paso de este portal" />
              <button className="primary" type="submit">
                Agregar paso
              </button>
            </form>
          </div>
        </>
      )}
    </section>
  )
}
