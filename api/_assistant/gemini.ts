import { AssistantError } from './error.js'
import { sendWithRetries } from './retry.js'

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions'
const MAX_OUTPUT_TOKENS = 2048
const MAX_REQUESTS_PER_QUESTION = 8

export const STEP = {
  USER_INPUT: 'user_input',
  FUNCTION_CALL: 'function_call',
  FUNCTION_RESULT: 'function_result',
} as const

export interface FunctionTool {
  type: 'function'
  name: string
  description: string
  parameters: { type: 'object'; properties: Record<string, unknown>; required: string[] }
}
export interface Step {
  type: string
  [field: string]: unknown
}
export interface FunctionCall {
  id: string
  name: string
  arguments: unknown
}
export interface GenerateInput {
  system: string
  steps: Step[]
  tools: FunctionTool[]
}
export type Generate = (input: GenerateInput, signal: AbortSignal) => Promise<Step[]>

export const userInput = (content: string): Step => ({
  type: STEP.USER_INPUT,
  content: [{ type: 'text', text: content }],
})

export const functionResult = ({ id, name }: FunctionCall, result: unknown): Step => ({
  type: STEP.FUNCTION_RESULT,
  name,
  call_id: id,
  result: [{ type: 'text', text: JSON.stringify(result) }],
})

export const functionCalls = (steps: Step[]): FunctionCall[] =>
  steps.flatMap((step) =>
    step.type === STEP.FUNCTION_CALL && typeof step.id === 'string' && typeof step.name === 'string'
      ? [{ id: step.id, name: step.name, arguments: step.arguments }]
      : [],
  )

export const createGemini = (key: string, models: string[]): Generate => {
  let requests = 0
  return async ({ system, steps, tools }, signal) => {
    const response = await sendWithRetries(async (attempt) => {
      if (++requests > MAX_REQUESTS_PER_QUESTION)
        throw new AssistantError('The question needed too many requests to Gemini')
      return fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        signal,
        body: JSON.stringify({
          model: models[attempt % models.length],
          store: false,
          system_instruction: system,
          input: steps,
          tools,
          generation_config: { tool_choice: 'any', thinking_level: 'low', max_output_tokens: MAX_OUTPUT_TOKENS },
        }),
      })
    }, signal)
    if (!response.ok) throw new AssistantError(`Gemini request failed with status ${response.status}`)
    const interaction = (await response.json()) as { steps?: Step[] }
    return interaction.steps ?? []
  }
}
