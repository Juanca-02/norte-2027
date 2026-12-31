import type { AppState, Habit, LifeArea, Priority, Purpose, RoutineBlock } from '../types'
import { officialCerts } from './certs'
import { todayKey, uid, weekdayIndex } from './dates'

export const WHEEL_AREAS = [
  'Salud',
  'Trabajo',
  'Universidad',
  'Dinero',
  'Familia',
  'Mente',
  'Descanso',
  'Crecimiento',
] as const

export function personalHabits(): Habit[] {
  return [
    {
      id: 'h-gym',
      name: 'Gimnasio 90 minutos',
      minAction: 'Ir al gimnasio. Esta misión no tiene versión corta.',
      weeklyTarget: 5,
      area: 'gimnasio',
      nonNegotiable: true,
      allowMin: false,
      logs: [],
      minLogs: [],
    },
    {
      id: 'h-water',
      name: 'Beber agua durante el día',
      minAction: 'Tomar un vaso ahora',
      weeklyTarget: 7,
      area: 'personal',
      nonNegotiable: true,
      allowMin: true,
      logs: [],
      minLogs: [],
    },
    {
      id: 'h-close',
      name: 'Cerrar el día',
      minAction: 'Anotar el primer paso de mañana',
      weeklyTarget: 6,
      area: 'personal',
      nonNegotiable: false,
      allowMin: true,
      logs: [],
      minLogs: [],
    },
    {
      id: 'h-sleep',
      name: 'Preparar el sueño',
      minAction: 'Bajar pantallas y dejar lista la ropa de mañana',
      weeklyTarget: 5,
      area: 'personal',
      nonNegotiable: false,
      allowMin: true,
      logs: [],
      minLogs: [],
    },
    {
      id: 'h-light',
      name: 'Movimiento ligero en casa',
      minAction: 'Caminar 15 minutos',
      weeklyTarget: 2,
      area: 'gimnasio',
      nonNegotiable: false,
      allowMin: true,
      logs: [],
      minLogs: [],
    },
    {
      id: 'h-study',
      name: 'Repaso o certificación',
      minAction: '15 minutos de un tema',
      weeklyTarget: 4,
      area: 'universidad',
      nonNegotiable: false,
      allowMin: true,
      logs: [],
      minLogs: [],
    },
  ]
}

export function personalPurposes(): Purpose[] {
  return [
    {
      id: 'p-body',
      title: 'Bajar de 190 lb a 145 lb y verme más torneado',
      why: 'Llegar al peso y a la vista de cuerpo que quiero.',
      targetDate: '2027-12-31',
      progress: 0,
      notes: 'Registro de peso y entrenamiento. No es un plan médico ni nutricional.',
      done: false,
      track: 'cuerpo',
    },
    {
      id: 'p-money',
      title: 'Ahorrar y pagar deudas',
      why: 'Liquidar deudas y llegar a un saldo concreto.',
      targetDate: '2027-12-31',
      progress: 0,
      notes: '',
      done: false,
      track: 'dinero',
    },
    {
      id: 'p-labsta',
      title: 'Construir la empresa y avanzar LabSTA',
      why: 'Mejorar las aplicaciones y hacer crecer el negocio.',
      targetDate: '2027-12-31',
      progress: 0,
      notes: '',
      done: false,
      track: 'negocio',
    },
    {
      id: 'p-certs',
      title: 'Certificaciones NSE, Cisco, Huawei, MikroTik, PM, Juniper y AWS',
      why: 'Obtener las certificaciones y las fechas de examen.',
      targetDate: '2027-12-31',
      progress: 0,
      notes: '',
      done: false,
      track: 'certs',
    },
  ]
}

export function personalCerts() {
  return officialCerts()
}

export function personalRoutine(): RoutineBlock[] {
  const weekdays = [1, 2, 3, 4, 5]
  const blocks: RoutineBlock[] = []
  for (const weekday of weekdays) {
    blocks.push(
      { id: `wd-${weekday}-wake`, weekday, time: '04:30', title: 'Despertar', area: 'personal' },
      { id: `wd-${weekday}-leave`, weekday, time: '06:00', title: 'Salida al trabajo', area: 'trabajo' },
      { id: `wd-${weekday}-work`, weekday, time: '08:00', title: 'Trabajo', area: 'trabajo' },
      { id: `wd-${weekday}-gym`, weekday, time: '17:30', title: 'Gimnasio 90 minutos', area: 'gimnasio' },
      { id: `wd-${weekday}-biz`, weekday, time: '19:30', title: 'Negocio / InDrive', area: 'extra' },
      { id: `wd-${weekday}-sleep`, weekday, time: '21:30', title: 'Preparar el sueño', area: 'personal' },
    )
  }
  blocks.push(
    { id: 'sat-uni', weekday: 6, time: '07:00', title: 'Universidad', area: 'universidad' },
    { id: 'sat-light', weekday: 6, time: '14:30', title: 'Movimiento ligero en casa', area: 'gimnasio' },
    { id: 'sat-biz', weekday: 6, time: '19:30', title: 'Negocio / InDrive', area: 'extra' },
    { id: 'sun-light', weekday: 0, time: '09:00', title: 'Movimiento ligero o descanso', area: 'gimnasio' },
    { id: 'sun-biz', weekday: 0, time: '19:30', title: 'Negocio / InDrive', area: 'extra' },
    { id: 'sun-plan', weekday: 0, time: '20:30', title: 'Mirar la semana', area: 'personal' },
  )
  return blocks
}

export function defaultQuests(day = todayKey()): Priority[] {
  const weekday = weekdayIndex(day)
  if (weekday >= 1 && weekday <= 5) {
    return [
      { id: uid(), title: 'Coordinar al personal', done: false, time: '', area: 'trabajo' },
      { id: uid(), title: 'Coordinar las actividades del día', done: false, time: '', area: 'trabajo' },
      { id: uid(), title: 'Revisar el control de actividades', done: false, time: '', area: 'trabajo' },
    ]
  }
  if (weekday === 6) {
    return [
      { id: uid(), title: 'Universidad 7:00 a 14:00', done: false, time: '07:00', area: 'universidad' },
      { id: uid(), title: 'Repaso corto o laboratorio', done: false, time: '', area: 'universidad' },
      { id: uid(), title: 'Avance de una certificación', done: false, time: '', area: 'universidad' },
    ]
  }
  return [
    { id: uid(), title: 'Planear la semana', done: false, time: '', area: 'personal' },
    { id: uid(), title: 'Movimiento ligero o descanso', done: false, time: '', area: 'gimnasio' },
    { id: uid(), title: 'Revisar deudas, ahorro y LabSTA', done: false, time: '', area: 'extra' },
  ]
}

export function personalState(day = todayKey()): AppState {
  return {
    version: 4,
    profileReady: true,
    onboarded: true,
    name: 'JuanCa',
    year: 2027,
    monthlyBudget: 0,
    savings: 0,
    savingsGoal: 0,
    gymWeeklyGoal: 5,
    waterGoal: 8,
    startWeightLb: 190,
    targetWeightLb: 145,
    wakeTime: '04:30',
    sleepTarget: '22:00',
    bedtimePrep: '21:30',
    purposes: personalPurposes(),
    certs: personalCerts(),
    customDoors: [],
    seenRank: 'E',
    habits: personalHabits(),
    prioritiesByDate: { [day]: defaultQuests(day) },
    agenda: [],
    routine: [],
    activeCertByBrand: {},
    skippedRoutine: [],
    money: [],
    debts: [],
    lists: [
      { id: 'compras', name: 'Compras', items: [] },
      { id: 'pendientes', name: 'Pendientes', items: [] },
      { id: 'leftovers', name: 'Lo que no se completó', items: [] },
    ],
    inbox: [],
    moodByDate: {},
    energyByDate: {},
    ritualByDate: {
      [day]: { firstStep: 'Tomar agua y abrir la primera misión', closed: false, note: '' },
    },
    waterByDate: {},
    wheel: Object.fromEntries(WHEEL_AREAS.map((area) => [area, 5])),
    vision: [
      { id: 'v-body', text: '145 lb y un cuerpo más torneado' },
      { id: 'v-money', text: 'Deudas liquidadas y un saldo concreto' },
      { id: 'v-lab', text: 'LabSTA y la empresa avanzando' },
      { id: 'v-certs', text: 'Certificaciones de redes, PM y AWS' },
    ],
    visionPhotos: [],
    meals: [],
    weights: [{ id: 'w-start', date: day, lb: 190 }],
    moves: [],
    workouts: [],
    seenLevel: 1,
    theme: 'dark',
    notificationsOn: false,
  }
}

export function areaQuest(title: string, area: LifeArea): Priority {
  return { id: uid(), title, done: false, time: '', area }
}
