import { describe, expect, it, vi } from 'vitest'
import { AUTHOR, SPECIALIST, type Specialist } from '../../api/_assistant/contract'
import { STEP, type Generate, type Step } from '../../api/_assistant/gemini'
import { answerQuestion } from '../../api/_assistant/orchestrator'
import { TOOL } from '../../api/_assistant/tools'
import { PRODUCTS } from './products'

const call = (name: string, args: unknown): Step => ({
  type: STEP.FUNCTION_CALL,
  id: `call-${name}`,
  name,
  arguments: args,
})
const delegate = (specialist: string) => [call('delegate', { specialist })]
const answer = (text: string, skus: string[] = []) => [call('answer', { text, skus, suggestions: [] })]
const searchBearing = [call(TOOL.SEARCH, { query: 'rodamiento 6206' })]

const run = async (...turns: Step[][]) => {
  const generate = vi.fn<Generate>()
  for (const turn of turns) generate.mockResolvedValueOnce(turn)
  generate.mockResolvedValue([])
  const request = { question: '¿Cuánto vale el rodamiento?', history: [{ author: AUTHOR.USER, text: 'Hola' }] }
  const reply = answerQuestion(request, { generate, products: PRODUCTS, signal: new AbortController().signal })
  await reply.catch(() => undefined)
  return { reply, generate }
}

describe('answerQuestion', () => {
  it('delegates, looks up the catalog and answers', async () => {
    const turns = [delegate(SPECIALIST.CATALOG), searchBearing, answer('Quedan {existencias:TRA-202}.', ['TRA-202'])]

    const { reply } = await run(...turns)

    await expect(reply).resolves.toEqual({
      specialist: SPECIALIST.CATALOG,
      text: 'Quedan 34 unidades.',
      skus: ['TRA-202'],
      suggestions: [],
    })
  })

  it('returns the lookup to the model with the real price and stock', async () => {
    const turns = [delegate(SPECIALIST.CATALOG), searchBearing, answer('Listo')]

    const { generate } = await run(...turns)

    const sent = JSON.stringify(generate.mock.calls[2]?.[0].steps.at(-1))
    expect(sent).toContain('function_result')
    expect(sent).toContain('45000')
    expect(sent).toContain('34')
  })

  it.each<[Specialist, string[]]>([
    [SPECIALIST.CATALOG, [TOOL.SEARCH, TOOL.DETAIL, 'answer']],
    [SPECIALIST.INVENTORY, [TOOL.STATUS, TOOL.DETAIL, 'answer']],
    [SPECIALIST.DIAGNOSIS, [TOOL.SYMPTOM, TOOL.SEARCH, 'answer']],
    [SPECIALIST.HOST, [TOOL.SEARCH, 'answer']],
  ])('gives the %s specialist only its tools', async (specialist, expected) => {
    const turns = [delegate(specialist), answer('Con gusto')]

    const { generate } = await run(...turns)

    expect(generate.mock.calls[1]?.[0].tools.map((tool) => tool.name)).toEqual(expected)
  })

  it('sends the question as data and never inside the instructions', async () => {
    const turns = [delegate(SPECIALIST.HOST), answer('Con gusto')]

    const { generate } = await run(...turns)

    for (const [{ system, steps }] of generate.mock.calls) {
      expect(system).not.toContain('¿Cuánto vale el rodamiento?')
      expect(steps[0]).toMatchObject({
        type: STEP.USER_INPUT,
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              history: [{ author: AUTHOR.USER, text: 'Hola' }],
              question: '¿Cuánto vale el rodamiento?',
            }),
          },
        ],
      })
    }
  })

  it.each([
    ['a price without looking it up', [delegate(SPECIALIST.CATALOG), answer('Vale {precio:TRA-202}.')]],
    ['an unknown specialist', [delegate('administrador')]],
    ['a tool of another specialist', [delegate(SPECIALIST.CATALOG), [call(TOOL.STATUS, { status: 'out' })]]],
    ['a tool that does not exist', [delegate(SPECIALIST.CATALOG), [call('register_stock_movement', {})]]],
    ['too many lookups at once', [delegate(SPECIALIST.CATALOG), Array(4).fill(searchBearing[0])]],
    ['an empty answer', [delegate(SPECIALIST.CATALOG), answer('')]],
    ['no answer', [delegate(SPECIALIST.CATALOG)]],
  ])('rejects %s', async (_case, turns) => {
    const { reply } = await run(...turns)

    await expect(reply).rejects.toThrow()
  })

  it('returns the steps of the model before the result of the lookup', async () => {
    const turns = [delegate(SPECIALIST.CATALOG), searchBearing, answer('Listo')]

    const { generate } = await run(...turns)

    const types = generate.mock.calls[2]?.[0].steps.map((step) => step.type)
    expect(types).toEqual([STEP.USER_INPUT, STEP.FUNCTION_CALL, STEP.FUNCTION_RESULT])
  })

  it('allows only the answer in the last round', async () => {
    const turns = [delegate(SPECIALIST.CATALOG), searchBearing, searchBearing, searchBearing, answer('Listo')]

    const { generate } = await run(...turns)

    expect(generate.mock.calls[4]?.[0].tools.map((tool) => tool.name)).toEqual(['answer'])
  })

  it('asks for a correction when the answer has invented data', async () => {
    const turns = [
      delegate(SPECIALIST.CATALOG),
      searchBearing,
      answer('Vale $ 1.000'),
      answer('Vale {precio:TRA-202}', ['TRA-202']),
    ]

    const { reply, generate } = await run(...turns)

    const correction = JSON.stringify(generate.mock.calls[3]?.[0].steps.at(-1))
    expect(correction).toContain('call-answer')
    expect(correction).toContain('The answer has data that is not in the catalog')
    await expect(reply).resolves.toMatchObject({ skus: ['TRA-202'], text: expect.stringContaining('45.000') })
  })

  it('keeps the lookups that arrive with a rejected answer', async () => {
    const turns = [
      delegate(SPECIALIST.CATALOG),
      [...searchBearing, ...answer('Vale $ 1.000')],
      answer('Vale {precio:TRA-202}', ['TRA-202']),
    ]

    const { reply } = await run(...turns)

    await expect(reply).resolves.toMatchObject({ skus: ['TRA-202'] })
  })

  it('stops after five requests to the model', async () => {
    const turns = [delegate(SPECIALIST.CATALOG), ...Array(9).fill(searchBearing)]

    const { reply, generate } = await run(...turns)

    await expect(reply).rejects.toThrow()
    expect(generate).toHaveBeenCalledTimes(5)
  })
})
