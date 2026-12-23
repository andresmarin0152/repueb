import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { geminiAssistantAdapter } from '@/modules/assistant/adapters/assistant.gemini.adapter'
import { LIMIT } from '../../api/_assistant/contract'
import { ASK, AUTHOR, SPECIALIST } from '@/modules/assistant/assistant.types'
import { SAMPLE_PRODUCTS } from '@/modules/catalog/adapters/catalog.sample-data'

const QUESTION = '¿Me sirve el rodamiento 6206 para la de 35 kilos?'
const REPLY = { specialist: SPECIALIST.CATALOG, text: 'Sí le sirve.', skus: ['TRA-202'], suggestions: [] }
const network = vi.fn<typeof fetch>()
const history = Array.from({ length: 9 }, (_, i) => ({ author: AUTHOR.USER, text: `Mensaje ${i}` }))

const ask = async (question: string) => {
  const answer = geminiAssistantAdapter.ask(question, SAMPLE_PRODUCTS, history)
  await vi.runAllTimersAsync()
  return answer
}

describe('Gemini assistant', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('fetch', network)
  })
  afterEach(() => {
    network.mockReset()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('shows the answer of the server marked as AI', async () => {
    network.mockResolvedValue(Response.json(REPLY))

    const answer = await ask(QUESTION)

    expect(answer).toEqual({ ...REPLY, fromAi: true })
  })

  it('sends only the last messages', async () => {
    network.mockResolvedValue(Response.json(REPLY))

    await ask(QUESTION)

    const body = JSON.parse(String(network.mock.calls[0]?.[1]?.body))
    expect(body.history.map((turn: { text: string }) => turn.text)).toEqual([
      'Mensaje 3',
      'Mensaje 4',
      'Mensaje 5',
      'Mensaje 6',
      'Mensaje 7',
      'Mensaje 8',
    ])
  })

  it('also asks Gemini when the visitor touches an idea', async () => {
    network.mockResolvedValue(Response.json(REPLY))

    const answer = await ask(ASK.NO_DRAIN)

    expect(network).toHaveBeenCalledOnce()
    expect(answer.fromAi).toBe(true)
  })

  it('cuts long messages of the history and sets a time limit', async () => {
    network.mockResolvedValue(Response.json(REPLY))

    const answer = geminiAssistantAdapter.ask(QUESTION, SAMPLE_PRODUCTS, [
      { author: AUTHOR.USER, text: 'a'.repeat(2000) },
    ])
    await answer

    const options = network.mock.calls[0]?.[1]
    expect(JSON.parse(String(options?.body)).history[0].text).toHaveLength(LIMIT.HISTORY_TEXT)
    expect(options?.signal).toBeInstanceOf(AbortSignal)
  })

  it.each([
    ['the server rejects', async () => new Response(null, { status: 429 })],
    ['the answer has another format', async () => Response.json({ text: 'Hola' })],
    [
      'there is no connection',
      async () => {
        throw new TypeError('offline')
      },
    ],
  ])('falls back to the rules when %s', async (_case, respond) => {
    network.mockImplementation(respond)

    const answer = await ask(QUESTION)

    expect(answer.fromAi).toBeUndefined()
    expect(answer.skus).toEqual(['TRA-202'])
  })
})
