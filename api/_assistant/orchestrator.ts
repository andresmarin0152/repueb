import { checkAnswer } from './answer.js'
import type { CatalogProduct } from './catalog.js'
import { parseSpecialist, SPECIALIST, type ChatReply, type ChatRequest, type Specialist } from './contract.js'
import { AssistantError } from './error.js'
import { functionCalls, functionResult, userInput, type FunctionTool, type Generate, type Step } from './gemini.js'
import { ROUTER_PROMPT, SPECIALISTS } from './specialists.js'
import { runTool, TOOLS, type ToolName } from './tools.js'

const MAX_ROUNDS = 4
const MAX_CALLS_PER_ROUND = 3

const CORRECTION =
  'Write the answer again. Prices and units only with marks of parts returned by the tools, no other amounts, references, links or figures above 999. Fill every field.'

const DELEGATE: FunctionTool = {
  type: 'function',
  name: 'delegate',
  description: 'Sends the question to one specialist.',
  parameters: {
    type: 'object',
    properties: { specialist: { type: 'string', enum: Object.values(SPECIALIST) } },
    required: ['specialist'],
  },
}
const ANSWER: FunctionTool = {
  type: 'function',
  name: 'answer',
  description: 'Sends the final answer to the user.',
  parameters: {
    type: 'object',
    properties: {
      text: { type: 'string' },
      skus: { type: 'array', items: { type: 'string' }, description: 'References mentioned in the text.' },
      suggestions: { type: 'array', items: { type: 'string' } },
    },
    required: ['text', 'skus', 'suggestions'],
  },
}

export interface OrchestratorServices {
  generate: Generate
  products: CatalogProduct[]
  signal: AbortSignal
}

const chooseSpecialist = async (question: Step, { generate, signal }: OrchestratorServices): Promise<Specialist> => {
  const steps = await generate({ system: ROUTER_PROMPT, steps: [question], tools: [DELEGATE] }, signal)
  const specialist = parseSpecialist(functionCalls(steps).find((call) => call.name === DELEGATE.name)?.arguments)
  if (!specialist) throw new AssistantError('The orchestrator did not choose a specialist')
  return specialist
}

export const answerQuestion = async (
  { question, history }: ChatRequest,
  services: OrchestratorServices,
): Promise<ChatReply> => {
  const input = userInput(JSON.stringify({ history, question }))
  const specialist = await chooseSpecialist(input, services)
  const { prompt, tools } = SPECIALISTS[specialist]
  const isAllowed = (name: string): name is ToolName => tools.some((tool) => tool === name)

  const steps: Step[] = [input]
  const seen: CatalogProduct[] = []
  let failure = 'The specialist did not answer in time'
  for (let round = 1; round <= MAX_ROUNDS; round++) {
    const available = round === MAX_ROUNDS ? [ANSWER] : [...tools.map((name) => TOOLS[name]), ANSWER]
    const output = await services.generate({ system: prompt, steps, tools: available }, services.signal)
    const calls = functionCalls(output)

    const answer = calls.find((call) => call.name === ANSWER.name)
    if (answer) {
      try {
        return checkAnswer(specialist, answer.arguments, seen)
      } catch (error) {
        if (!(error instanceof AssistantError)) throw error
        failure = error.message
      }
    }
    if (!calls.length || calls.length > MAX_CALLS_PER_ROUND) break

    steps.push(...output)
    for (const call of calls) {
      if (call.name === ANSWER.name) {
        steps.push(functionResult(call, { error: `${failure}. ${CORRECTION}` }))
        continue
      }
      if (!isAllowed(call.name)) throw new AssistantError('The specialist asked for a tool it does not have')
      const { found, result } = runTool(call.name, call.arguments, services.products)
      seen.push(...found)
      steps.push(functionResult(call, result))
    }
  }
  throw new AssistantError(failure)
}
