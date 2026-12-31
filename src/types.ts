export type Mood = 'great' | 'good' | 'ok' | 'low' | 'bad'
export type Energy = 'low' | 'ok' | 'high'
export type Theme = 'dark' | 'light'
export type Tab = 'hoy' | 'plan' | 'habitos' | 'mas'
export type LifeArea = 'trabajo' | 'universidad' | 'extra' | 'gimnasio' | 'personal'
export type MoreView =
  | 'menu'
  | 'finanzas'
  | 'vision'
  | 'rueda'
  | 'salud'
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
}

export interface Habit {
  id: string
  name: string
  minAction: string
  weeklyTarget: number
  area: LifeArea
  nonNegotiable: boolean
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
}

export interface MoneyEntry {
  id: string
  date: string
  kind: 'in' | 'out'
  amount: number
  note: string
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
  kg: number
}

export interface MoveLog {
  id: string
  date: string
  minutes: number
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

export interface AppState {
  version: 3
  onboarded: boolean
  name: string
  year: number
  monthlyBudget: number
  gymWeeklyGoal: number
  purposes: Purpose[]
  habits: Habit[]
  prioritiesByDate: Record<string, Priority[]>
  agenda: AgendaItem[]
  money: MoneyEntry[]
  lists: TodoList[]
  inbox: InboxItem[]
  moodByDate: Record<string, Mood>
  energyByDate: Record<string, Energy>
  ritualByDate: Record<string, DayRitual>
  wheel: Record<string, number>
  vision: VisionNote[]
  visionPhotos: string[]
  meals: MealLog[]
  weights: WeightLog[]
  moves: MoveLog[]
  theme: Theme
}
