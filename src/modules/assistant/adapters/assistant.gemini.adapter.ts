import { CHAT_PATH, LIMIT, parseChatReply } from '../../../../api/_assistant/contract'
import type { ChatTurn } from '../assistant.types'
import type { AssistantAdapter } from './assistant.adapter'
import { rulesAssistantAdapter } from './assistant.rules.adapter'

const TIMEOUT_MS = 28_000

const askGemini = async (question: string, history: ChatTurn[]) => {
  const response = await fetch(CHAT_PATH, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    body: JSON.stringify({
      question,
      history: history
        .slice(-LIMIT.HISTORY_TURNS)
        .map(({ author, text }) => ({ author, text: text.slice(0, LIMIT.HISTORY_TEXT) })),
    }),
  })
  const reply = response.ok ? parseChatReply(await response.json()) : undefined
  if (!reply) throw new Error('Gemini is not available')
  return { ...reply, fromAi: true }
}

export const geminiAssistantAdapter: AssistantAdapter = {
  ask: async (question, products, history) => {
    try {
      return await askGemini(question, history)
    } catch {
      return rulesAssistantAdapter.ask(question, products, history)
    }
  },
}
