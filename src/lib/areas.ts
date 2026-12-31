import type { LifeArea } from '../types'

export const AREAS: { id: LifeArea; label: string }[] = [
  { id: 'trabajo', label: 'Trabajo' },
  { id: 'universidad', label: 'Universidad' },
  { id: 'extra', label: 'Negocio / InDrive' },
  { id: 'gimnasio', label: 'Gimnasio' },
  { id: 'personal', label: 'Personal' },
]

export function areaLabel(area: LifeArea | undefined): string {
  return AREAS.find((item) => item.id === area)?.label ?? 'Personal'
}
