import { ENV } from './env'

const ASSISTANT_SOURCE = { RULES: 'rules', GEMINI: 'gemini' } as const

export const USES_GEMINI = ENV.ASSISTANT === ASSISTANT_SOURCE.GEMINI
