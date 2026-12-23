export const CHAT_PATH = '/api/chat'

export const SPECIALIST = {
  HOST: 'anfitrion',
  CATALOG: 'catalogo',
  DIAGNOSIS: 'diagnostico',
  INVENTORY: 'inventario',
} as const
export type Specialist = (typeof SPECIALIST)[keyof typeof SPECIALIST]

export const AUTHOR = { USER: 'user', ASSISTANT: 'assistant' } as const
export type Author = (typeof AUTHOR)[keyof typeof AUTHOR]

export const LIMIT = {
  QUESTION: 300,
  HISTORY_TURNS: 6,
  HISTORY_TEXT: 800,
  ANSWER: 700,
  SKUS: 4,
  SUGGESTIONS: 3,
  SUGGESTION_TEXT: 80,
} as const

export const SKU = /[A-Z]{3}-\d{3}(?!\d)/gi

export interface ChatTurn {
  author: Author
  text: string
}
export interface ChatRequest {
  question: string
  history: ChatTurn[]
}
export interface ChatReply {
  specialist: Specialist
  text: string
  skus: string[]
  suggestions: string[]
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const isText = (value: unknown, max: number): value is string =>
  typeof value === 'string' && value.trim().length > 0 && value.length <= max
const isOneOf = <Value extends string>(options: Record<string, Value>, value: unknown): value is Value =>
  Object.values<unknown>(options).includes(value)

const isTurn = (value: unknown): value is ChatTurn =>
  isRecord(value) && isOneOf(AUTHOR, value.author) && isText(value.text, LIMIT.HISTORY_TEXT)

export const parseChatRequest = (value: unknown): ChatRequest | undefined => {
  if (!isRecord(value) || !isText(value.question, LIMIT.QUESTION)) return undefined
  const { history } = value
  if (!Array.isArray(history) || history.length > LIMIT.HISTORY_TURNS || !history.every(isTurn)) return undefined
  return { question: value.question.trim(), history: history.map(({ author, text }) => ({ author, text })) }
}

export const parseSpecialist = (value: unknown): Specialist | undefined =>
  isRecord(value) && isOneOf(SPECIALIST, value.specialist) ? value.specialist : undefined

export const parseChatReply = (value: unknown): ChatReply | undefined => {
  const specialist = parseSpecialist(value)
  if (
    !specialist ||
    !isRecord(value) ||
    !isText(value.text, LIMIT.ANSWER) ||
    !Array.isArray(value.skus) ||
    !Array.isArray(value.suggestions)
  )
    return undefined
  return {
    specialist,
    text: value.text.trim(),
    skus: [...new Set(value.skus.filter((item) => typeof item === 'string'))].slice(0, LIMIT.SKUS),
    suggestions: [...new Set(value.suggestions.filter((item) => isText(item, LIMIT.SUGGESTION_TEXT)))].slice(
      0,
      LIMIT.SUGGESTIONS,
    ),
  }
}
