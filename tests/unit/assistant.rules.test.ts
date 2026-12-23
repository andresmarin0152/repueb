import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { rulesAssistantAdapter } from '@/modules/assistant/adapters/assistant.rules.adapter'
import { ASK, askAlternatives, SPECIALIST } from '@/modules/assistant/assistant.types'
import { SAMPLE_PRODUCTS } from '@/modules/catalog/adapters/catalog.sample-data'

const ask = async (question: string) => {
  const answer = rulesAssistantAdapter.ask(question, SAMPLE_PRODUCTS, [])
  await vi.runAllTimersAsync()
  return answer
}

const followSuggestions = async (start: string[]) => {
  const answers = new Map<string, string[]>()
  const pending = [...start]
  for (let question = pending.pop(); question; question = pending.pop()) {
    if (answers.has(question)) continue
    const { skus, suggestions } = await ask(question)
    answers.set(question, skus)
    pending.push(...suggestions)
  }
  return answers
}

describe('rules assistant', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it.each([
    ['¿Para qué sirve SEC-502?', SPECIALIST.CATALOG, ['SEC-502']],
    ['Precio del rodamiento 6206', SPECIALIST.CATALOG, ['TRA-202']],
    [askAlternatives('TRA-204'), SPECIALIST.CATALOG, ['TRA-202', 'TRA-203']],
    [askAlternatives('SEC-502'), SPECIALIST.CATALOG, []],
    [ASK.OUT, SPECIALIST.INVENTORY, ['TRA-204', 'SEC-502']],
    [ASK.LOW, SPECIALIST.INVENTORY, ['AGV-101', 'TRA-203', 'SEL-401']],
    [ASK.NO_DRAIN, SPECIALIST.DIAGNOSIS, ['AGV-102', 'AGV-103']],
    ['Hola', SPECIALIST.HOST, []],
    ['algo que no existe', SPECIALIST.CATALOG, []],
  ])('sends "%s" to %s', async (question, specialist, skus) => {
    const answer = await ask(question)

    expect(answer).toMatchObject({ specialist, skus })
  })

  it('can answer every idea it suggests', async () => {
    const firstIdeas = Object.values(ASK)

    const answers = await followSuggestions(firstIdeas)

    const unanswered = [...answers].filter(([, skus]) => !skus.length).map(([question]) => question)
    expect(answers.size).toBeGreaterThan(firstIdeas.length)
    expect(unanswered).toEqual([])
  })
})
