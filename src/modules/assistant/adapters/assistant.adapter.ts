import type { Product } from '@/modules/catalog'
import { USES_GEMINI } from '@/shared/config/assistant'
import type { AssistantReply, ChatTurn } from '../assistant.types'
import { geminiAssistantAdapter } from './assistant.gemini.adapter'
import { rulesAssistantAdapter } from './assistant.rules.adapter'

export interface AssistantAdapter {
  ask: (question: string, products: Product[], history: ChatTurn[]) => Promise<AssistantReply>
}

export const assistantAdapter: AssistantAdapter = USES_GEMINI ? geminiAssistantAdapter : rulesAssistantAdapter
