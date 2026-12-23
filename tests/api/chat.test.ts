import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { POST } from '../../api/chat'
import { SPECIALIST } from '../../api/_assistant/contract'
import { resetLimits } from '../../api/_assistant/guard'
import { PRODUCTS } from './products'

const SECRET = 'test-gemini-key'
const HOST = 'repueb.test'
const GEMINI = 'generativelanguage.googleapis.com'
const LIMIT_PER_VISITOR = 8
const LIMIT_TOTAL = 40
const MAIN_MODEL = 'gemini-3.5-flash-lite'
const BACKUP_MODEL = 'gemini-3.1-flash-lite'
const FIRST_DELAY_MS = 300
const REQUESTS_PER_QUESTION = 8

const ask = (changes: { headers?: Record<string, string>; body?: string } = {}) =>
  POST(
    new Request(`https://${HOST}/api/chat`, {
      method: 'POST',
      headers: {
        host: HOST,
        origin: `https://${HOST}`,
        'content-type': 'application/json',
        'x-real-ip': '10.0.0.1',
        ...changes.headers,
      },
      body: changes.body ?? JSON.stringify({ question: 'Hola', history: [] }),
    }),
  )

const askWithoutWaiting = async () => {
  vi.useFakeTimers()
  const answered = ask()
  await vi.runAllTimersAsync()
  return answered
}

const functionCall = (name: string, args: unknown) =>
  Response.json({ steps: [{ type: 'function_call', id: '1', name, arguments: args }] })
const network = vi.fn<typeof fetch>()
const geminiCalls = () => network.mock.calls.filter(([url]) => String(url).includes(GEMINI))

const respondWell = () =>
  network.mockImplementation(async (url) => {
    if (!String(url).includes(GEMINI)) return Response.json(PRODUCTS)
    return geminiCalls().length % 2
      ? functionCall('delegate', { specialist: SPECIALIST.HOST })
      : functionCall('answer', { text: '¡Hola!', skus: [], suggestions: [] })
  })

describe('POST /api/chat', () => {
  beforeEach(() => {
    vi.stubEnv('GEMINI_API_KEY', SECRET)
    vi.stubEnv('VITE_SUPABASE_URL', 'http://database.test')
    vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'public')
    vi.stubGlobal('fetch', network)
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    respondWell()
  })
  afterEach(() => {
    resetLimits()
    vi.useRealTimers()
    network.mockReset()
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('answers a valid question', async () => {
    const response = await ask()

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ specialist: SPECIALIST.HOST, text: '¡Hola!', skus: [], suggestions: [] })
  })

  it('asks Gemini not to store the conversation and sends the key only in a header', async () => {
    await ask()

    const [url, options] = geminiCalls()[0]!
    expect(String(url)).not.toContain(SECRET)
    expect(options?.body).not.toContain(SECRET)
    expect(options?.headers).toMatchObject({ 'x-goog-api-key': SECRET })
    expect(JSON.parse(String(options?.body))).toMatchObject({ store: false, generation_config: { tool_choice: 'any' } })
  })

  it.each([
    ['another website', 403, { headers: { origin: 'https://evil.test' } }],
    ['a broken origin', 403, { headers: { origin: 'null' } }],
    ['another content type', 415, { headers: { 'content-type': 'text/plain' } }],
    ['a body that is too long', 413, { headers: { 'content-length': '20000' } }],
    ['broken JSON', 400, { body: '{' }],
    [
      'a long body without its length',
      400,
      { body: JSON.stringify({ question: 'Hola', history: [], extra: 'x'.repeat(20_000) }) },
    ],
  ])('rejects %s without calling Gemini', async (_case, status, changes) => {
    const response = await ask(changes)

    expect(response.status).toBe(status)
    expect(network).not.toHaveBeenCalled()
  })

  it('limits how much one visitor can ask, without blocking another', async () => {
    for (let i = 0; i < LIMIT_PER_VISITOR; i++) await ask()

    const blocked = await ask()
    const other = await ask({ headers: { 'x-real-ip': '10.0.0.2' } })

    expect(blocked.status).toBe(429)
    expect(other.status).toBe(200)
  })

  it('counts one IPv6 network as one visitor', async () => {
    for (let i = 0; i < LIMIT_PER_VISITOR; i++) await ask({ headers: { 'x-real-ip': `2001:db8:1:2:3:4:5:${i}` } })

    const blocked = await ask({ headers: { 'x-real-ip': '2001:db8:1:2:9:9:9:9' } })

    expect(blocked.status).toBe(429)
  })

  it('does not count invalid questions', async () => {
    for (let i = 0; i < LIMIT_PER_VISITOR; i++) await ask({ body: '{' })

    const response = await ask()

    expect(response.status).toBe(200)
  })

  it('limits all visitors together and recovers after a minute', async () => {
    vi.useFakeTimers()
    for (let i = 0; i < LIMIT_TOTAL; i++) await ask({ headers: { 'x-real-ip': `10.0.1.${i}` } })

    const blocked = await ask()
    vi.advanceTimersByTime(60_000)
    const recovered = await ask()

    expect(blocked.status).toBe(429)
    expect(recovered.status).toBe(200)
  })

  it.each([
    ['Gemini is overloaded', GEMINI, async () => new Response(null, { status: 503 })],
    ['Gemini has no quota left', GEMINI, async () => new Response(null, { status: 429 })],
    [
      'the connection to Gemini drops',
      GEMINI,
      async () => {
        throw new TypeError('fetch failed')
      },
    ],
    [
      'the connection to the database drops',
      'database.test',
      async () => {
        throw new TypeError('fetch failed')
      },
    ],
  ])('tries again when %s', async (_case, host, failOnce) => {
    let hasFailed = false
    let answers = 0
    network.mockImplementation(async (url) => {
      if (!hasFailed && String(url).includes(host)) {
        hasFailed = true
        return failOnce()
      }
      if (!String(url).includes(GEMINI)) return Response.json(PRODUCTS)
      return answers++
        ? functionCall('answer', { text: '¡Hola!', skus: [], suggestions: [] })
        : functionCall('delegate', { specialist: SPECIALIST.HOST })
    })

    const response = await askWithoutWaiting()

    expect(hasFailed).toBe(true)
    expect(response.status).toBe(200)
  })

  it('switches between the main and the backup model when the first one is not available', async () => {
    network.mockImplementation(async (url) =>
      String(url).includes(GEMINI) ? new Response(null, { status: 429 }) : Response.json(PRODUCTS),
    )

    await askWithoutWaiting()

    const models = geminiCalls().map(([, options]) => JSON.parse(String(options?.body)).model)
    expect(models).toEqual([MAIN_MODEL, BACKUP_MODEL, MAIN_MODEL, BACKUP_MODEL])
  })

  it('waits before trying again', async () => {
    vi.useFakeTimers()
    network.mockImplementation(async (url) =>
      String(url).includes(GEMINI) ? new Response(null, { status: 503 }) : Response.json(PRODUCTS),
    )

    const answered = ask()
    await vi.advanceTimersByTimeAsync(FIRST_DELAY_MS - 1)
    const before = geminiCalls().length
    await vi.advanceTimersByTimeAsync(1)
    const after = geminiCalls().length
    await vi.runAllTimersAsync()
    await answered

    expect([before, after]).toEqual([1, 2])
  })

  it('stops waiting to try again when the time runs out', async () => {
    vi.useFakeTimers()
    const limit = new AbortController()
    vi.spyOn(AbortSignal, 'timeout').mockReturnValue(limit.signal)
    network.mockImplementation(async (url) =>
      String(url).includes(GEMINI) ? new Response(null, { status: 503 }) : Response.json(PRODUCTS),
    )

    const answered = ask()
    await vi.advanceTimersByTimeAsync(FIRST_DELAY_MS - 1)
    limit.abort()
    const response = await answered

    expect(response.status).toBe(502)
    expect(geminiCalls()).toHaveLength(1)
  })

  it('limits the requests to Gemini for one question', async () => {
    const ATTEMPTS = 4
    network.mockImplementation(async (url) => {
      if (!String(url).includes(GEMINI)) return Response.json(PRODUCTS)
      const count = geminiCalls().length
      if (count % ATTEMPTS) return new Response(null, { status: 503 })
      return count === ATTEMPTS
        ? functionCall('delegate', { specialist: SPECIALIST.HOST })
        : functionCall('answer', { text: 'Vale $ 1', skus: [], suggestions: [] })
    })

    const response = await askWithoutWaiting()

    expect(response.status).toBe(502)
    expect(geminiCalls()).toHaveLength(REQUESTS_PER_QUESTION)
  })

  it('logs why the network failed', async () => {
    network.mockRejectedValue(new TypeError('fetch failed', { cause: { code: 'ENOTFOUND' } }))

    await askWithoutWaiting()

    expect(console.error).toHaveBeenCalledWith('Assistant failed:', 'TypeError ENOTFOUND')
  })

  it('gives up when the time runs out', async () => {
    vi.spyOn(AbortSignal, 'timeout').mockReturnValue(AbortSignal.abort())
    respondWell()
    const answerWell = network.getMockImplementation()!
    network.mockImplementation(async (url, options) => {
      if (String(url).includes(GEMINI)) options?.signal?.throwIfAborted()
      return answerWell(url, options)
    })

    const response = await ask()

    expect(response.status).toBe(502)
  })

  it('does not log a key that is badly written', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'broken\nsecret')
    network.mockImplementation(async (url, options) => {
      new Headers(options?.headers)
      return String(url).includes(GEMINI) ? new Response() : Response.json(PRODUCTS)
    })

    const response = await askWithoutWaiting()

    expect(response.status).toBe(502)
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain('secret')
  })

  it('is unavailable without a key', async () => {
    vi.stubEnv('GEMINI_API_KEY', '')

    const response = await ask()

    expect(response.status).toBe(503)
  })

  it.each([
    [
      'Gemini runs out of quota',
      async (url: unknown) =>
        String(url).includes(GEMINI) ? new Response(`quota ${SECRET}`, { status: 429 }) : Response.json(PRODUCTS),
    ],
    ['the database fails', async () => new Response(null, { status: 500 })],
    [
      'the network fails',
      async () => {
        throw new TypeError('fetch failed')
      },
    ],
  ])('hides the details when %s', async (_case, respond) => {
    network.mockImplementation(respond)

    const response = await askWithoutWaiting()

    expect(response.status).toBe(502)
    expect(await response.text()).toBe('')
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain(SECRET)
  })
})
