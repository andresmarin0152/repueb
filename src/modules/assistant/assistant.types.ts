import {
  AUTHOR,
  LIMIT,
  SPECIALIST,
  type Author,
  type ChatReply,
  type ChatTurn,
  type Specialist,
} from '../../../api/_assistant/contract'
import type { Product } from '@/modules/catalog'

export { AUTHOR, SPECIALIST, type ChatTurn, type Specialist }

export const ASSISTANT = {
  NAME: 'Nayita',
  INVITATION: 'Hable con Nayita',
  FULL_NAME: 'Asistente Nayita',
  ROLE: 'Asistente virtual de repuestos',
} as const
export const SPECIALIST_LABEL: Record<Specialist, string> = {
  anfitrion: 'Ideas',
  catalogo: 'Catálogo',
  diagnostico: 'Diagnóstico',
  inventario: 'Inventario',
}
export interface AssistantReply extends ChatReply {
  fromAi?: boolean
}
export interface ChatMessage extends Partial<Omit<AssistantReply, 'text'>> {
  id: number
  author: Author
  text: string
}
export const QUESTION_MAX_LENGTH = LIMIT.QUESTION

export const ASK = {
  IDEAS: 'Deme ideas de mantenimiento',
  OUT: '¿Qué está agotado?',
  LOW: '¿Qué tiene stock bajo?',
  NO_DRAIN: 'La lavadora no drena',
  NOISE: 'La lavadora hace ruido',
  NO_HEAT: 'La secadora no calienta',
  SLOW_DRY: 'La secadora se demora',
  PRICE: 'Precio del rodamiento 6206',
  LEAK: 'La lavadora gotea',
  NO_SPIN: 'La lavadora no gira',
  NO_POWER: 'La lavadora no enciende',
  NO_FILL: 'La lavadora no llena',
} as const
const IDEAS_ON_SCREEN = 4
const MIN_IDEAS = 2
const shuffled = () =>
  Object.values<string>(ASK)
    .map((idea) => ({ idea, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ idea }) => idea)
export const SUGGESTIONS: string[] = shuffled().slice(0, IDEAS_ON_SCREEN)
export const freshIdeas = (proposed: string[], shown: string[], asked: string[]): string[] => {
  const isNew = (idea: string) => !shown.includes(idea)
  const pending = shuffled().filter((idea) => !asked.includes(idea))
  const fresh = proposed.filter((idea) => isNew(idea) && !asked.includes(idea))
  const extra = [...pending.filter(isNew), ...pending.filter((idea) => !isNew(idea))].filter(
    (idea) => !fresh.includes(idea),
  )
  return [...fresh, ...extra.slice(0, Math.max(0, MIN_IDEAS - fresh.length))]
}
export const askAlternatives = (sku: Product['sku']) => `Alternativas a ${sku}`
