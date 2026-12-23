import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { assistantAdapter } from '@/modules/assistant/adapters/assistant.adapter'
import { SPECIALIST } from '@/modules/assistant/assistant.types'
import { useAssistant } from '@/modules/assistant/useAssistant'

describe('useAssistant', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('waits for the catalog when the question arrives first', async () => {
    const { ask, messages } = useAssistant()

    const answered = ask('Precio del rodamiento 6206')
    await vi.runAllTimersAsync()
    await answered

    expect(messages.value.at(-1)?.skus).toEqual(['TRA-202'])
  })

  it('tells the assistant which parts were already on screen', async () => {
    const { ask } = useAssistant()
    const first = ask('Precio del rodamiento 6206')
    await vi.runAllTimersAsync()
    await first
    const spy = vi.spyOn(assistantAdapter, 'ask')

    const second = ask('¿Y para qué sirve?')
    await vi.runAllTimersAsync()
    await second

    const history = spy.mock.calls[0]?.[2]
    expect(history?.at(-1)?.text).toMatch(/^\[TRA-202\] /)
  })

  it('prefers ideas that were not shown before', async () => {
    const { ask, messages } = useAssistant()
    vi.spyOn(assistantAdapter, 'ask').mockResolvedValue({
      specialist: SPECIALIST.HOST,
      text: 'Listo',
      skus: [],
      suggestions: ['¿Me sirve otra?', '¿Y para secadora?'],
    })

    for (const question of ['Hola', 'Otra vez']) await ask(question)

    const [first, second] = messages.value
      .filter((message) => message.text === 'Listo')
      .map((message) => message.suggestions ?? [])
    expect(first).toEqual(['¿Me sirve otra?', '¿Y para secadora?'])
    expect(second?.some((idea) => first?.includes(idea))).toBe(false)
  })

  it('still offers ideas in a long conversation, never one already asked', async () => {
    const { ask, messages } = useAssistant()
    vi.spyOn(assistantAdapter, 'ask').mockResolvedValue({
      specialist: SPECIALIST.HOST,
      text: 'Sigamos',
      skus: [],
      suggestions: [],
    })
    const asked: string[] = []

    for (let turn = 0; turn < 8; turn++) {
      const question = messages.value.at(-1)?.suggestions?.[0] ?? ''
      asked.push(question)
      await ask(question)
    }

    const offered = messages.value
      .filter((message) => message.text === 'Sigamos')
      .map((message) => message.suggestions ?? [])
    expect(offered.map((ideas) => ideas.length)).toEqual(Array(8).fill(2))
    offered.forEach((ideas, turn) => {
      expect(ideas.filter((idea) => asked.slice(0, turn + 1).includes(idea))).toEqual([])
    })
  })
})
