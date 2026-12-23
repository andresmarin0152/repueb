const RETRIABLE_STATUS = new Set([429, 503])
const DELAYS_MS = [300, 900, 2000]

const isNetworkFailure = (error: unknown) => error instanceof TypeError

const wait = (ms: number, signal: AbortSignal) => {
  signal.throwIfAborted()
  return new Promise((resolve, reject) => {
    signal.addEventListener(
      'abort',
      () => {
        reject(signal.reason)
      },
      { once: true },
    )
    setTimeout(resolve, ms)
  })
}

export const sendWithRetries = async (
  send: (attempt: number) => Promise<Response>,
  signal: AbortSignal,
): Promise<Response> => {
  for (const [attempt, delay] of DELAYS_MS.entries()) {
    try {
      const response = await send(attempt)
      if (!RETRIABLE_STATUS.has(response.status)) return response
    } catch (error) {
      if (!isNetworkFailure(error)) throw error
    }
    await wait(delay, signal)
  }
  return send(DELAYS_MS.length)
}
