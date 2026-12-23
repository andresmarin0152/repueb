const WINDOW_MS = 60_000
const MAX_PER_VISITOR = 8
const MAX_TOTAL = 40
const MAX_BODY_BYTES = 16_000
const IPV6_NETWORK_GROUPS = 4
const JSON_TYPE = 'application/json'
const UNKNOWN_VISITOR = 'unknown'

export const STATUS = {
  BAD_REQUEST: 400,
  FORBIDDEN: 403,
  TOO_LARGE: 413,
  UNSUPPORTED_TYPE: 415,
  TOO_MANY: 429,
  BAD_GATEWAY: 502,
  UNAVAILABLE: 503,
} as const
type Rejection = (typeof STATUS)[keyof typeof STATUS]

const visits: { visitor: string; at: number }[] = []

const isSameOrigin = (request: Request) => {
  const origin = request.headers.get('origin')
  return origin !== null && URL.canParse(origin) && new URL(origin).host === request.headers.get('host')
}

const visitorOf = (request: Request) => {
  const address = request.headers.get('x-real-ip') ?? UNKNOWN_VISITOR
  return address.split('::')[0]?.split(':').slice(0, IPV6_NETWORK_GROUPS).join(':') || address
}

export const checkRequest = (request: Request): Rejection | undefined => {
  if (!isSameOrigin(request)) return STATUS.FORBIDDEN
  if (!request.headers.get('content-type')?.startsWith(JSON_TYPE)) return STATUS.UNSUPPORTED_TYPE
  if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) return STATUS.TOO_LARGE
  return undefined
}

export const readJson = async (request: Request): Promise<unknown> => {
  const reader = request.body?.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  try {
    for (let part = await reader?.read(); part?.value; part = await reader?.read()) {
      size += part.value.byteLength
      if (size > MAX_BODY_BYTES) {
        await reader?.cancel()
        return undefined
      }
      chunks.push(part.value)
    }
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    return undefined
  }
}

export const isOverLimit = (request: Request, now = Date.now()) => {
  const visitor = visitorOf(request)
  while (visits[0] && now - visits[0].at >= WINDOW_MS) visits.shift()
  if (visits.length >= MAX_TOTAL || visits.filter((visit) => visit.visitor === visitor).length >= MAX_PER_VISITOR)
    return true
  visits.push({ visitor, at: now })
  return false
}

export const resetLimits = () => {
  visits.length = 0
}
