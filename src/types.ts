export type Mood = 'great' | 'good' | 'ok' | 'low' | 'bad'
export type Energy = 'low' | 'ok' | 'high'
export type Theme = 'dark' | 'light'
export type Tab = 'hoy' | 'rutas' | 'plan' | 'mas'
export type LifeArea = 'trabajo' | 'universidad' | 'extra' | 'gimnasio' | 'personal'
export type PurposeTrack = 'cuerpo' | 'dinero' | 'negocio' | 'certs' | 'trabajo' | 'universidad' | 'personal'
export type MoreView =
  | 'menu'
  | 'finanzas'
  | 'vision'
  | 'rueda'
  | 'salud'
  | 'habitos'
  | 'listas'
  | 'inbox'
  | 'revision'
  | 'ajustes'

export interface Purpose {
  id: string
  title: string
  why: string
  targetDate: string
  progress: number
  notes: string
  done: boolean
  track: PurposeTrack
}

export interface Habit {
  id: string
  name: string
  minAction: string
  weeklyTarget: number
  area: LifeArea
  nonNegotiable: boolean
  allowMin: boolean
  logs: string[]
  minLogs: string[]
}

export interface Priority {
  id: string
  title: string
  done: boolean
  time: string
  area: LifeArea
}

export interface AgendaItem {
  id: string
  date: string
  time: string
  title: string
  done: boolean
  area: LifeArea
  routine?: boolean
}

export interface MoneyEntry {
  id: string
  date: string
  kind: 'in' | 'out'
  amount: number
  note: string
}

export interface Debt {
  id: string
  name: string
  remaining: number
}

export interface ListItem {
  id: string
  text: string
  done: boolean
}

export interface TodoList {
  id: string
  name: string
  items: ListItem[]
}

export interface InboxItem {
  id: string
  text: string
  done: boolean
}

export interface MealLog {
  id: string
  date: string
  text: string
}

export interface WeightLog {
  id: string
  date: string
  lb: number
}

export interface MoveLog {
  id: string
  date: string
  minutes: number
}

export interface LiftEntry {
  id: string
  exercise: string
  weightLb: number
  sets: number
  reps: number
}

export interface WorkoutLog {
  id: string
  date: string
  minutes: number
  notes: string
  lifts: LiftEntry[]
}

export interface Cert {
  id: string
  brand: string
  code: string
  name: string
  level: string
  requires: string[]
  requiresAny: string[]
  earned: boolean
  notes: string
}

export interface DoorStep {
  id: string
  title: string
  done: boolean
}

export interface CustomDoor {
  id: string
  name: string
  steps: DoorStep[]
}

export interface VisionNote {
  id: string
  text: string
}

export interface DayRitual {
  firstStep: string
  closed: boolean
  note: string
}

export interface RoutineBlock {
  id: string
  weekday: number
  time: string
  title: string
  area: LifeArea
}

export interface AppState {
  version: 4
  profileReady: boolean
  onboarded: boolean
  name: string
  year: number
  monthlyBudget: number
  savings: number
  savingsGoal: number
  gymWeeklyGoal: number
  waterGoal: number
  startWeightLb: number
  targetWeightLb: number
  wakeTime: string
  sleepTarget: string
  bedtimePrep: string
  purposes: Purpose[]
  certs: Cert[]
  activeCertByBrand: Record<string, string>
  customDoors: CustomDoor[]
  seenRank: string
  habits: Habit[]
  prioritiesByDate: Record<string, Priority[]>
  agenda: AgendaItem[]
  routine: RoutineBlock[]
  skippedRoutine: string[]
  money: MoneyEntry[]
  debts: Debt[]
  lists: TodoList[]
  inbox: InboxItem[]
  moodByDate: Record<string, Mood>
  energyByDate: Record<string, Energy>
  ritualByDate: Record<string, DayRitual>
  waterByDate: Record<string, number>
  wheel: Record<string, number>
  vision: VisionNote[]
  visionPhotos: string[]
  meals: MealLog[]
  weights: WeightLog[]
  moves: MoveLog[]
  workouts: WorkoutLog[]
  seenLevel: number
  theme: Theme
  notificationsOn: boolean
}
