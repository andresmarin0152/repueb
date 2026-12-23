import { createCatalog } from './_assistant/catalog.js'
import { parseChatRequest } from './_assistant/contract.js'
import { createGemini } from './_assistant/gemini.js'
import { describeError } from './_assistant/error.js'
import { checkRequest, isOverLimit, readJson, STATUS } from './_assistant/guard.js'
import { answerQuestion } from './_assistant/orchestrator.js'

const DEFAULT_MODEL = 'gemini-3.5-flash-lite'
const BACKUP_MODEL = 'gemini-3.1-flash-lite'
const TIMEOUT_MS = 25_000

const reject = (status: number) => new Response(null, { status })

export const POST = async (request: Request): Promise<Response> => {
  const { GEMINI_API_KEY, GEMINI_MODEL, VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY } = process.env
  if (!GEMINI_API_KEY || !VITE_SUPABASE_URL || !VITE_SUPABASE_PUBLISHABLE_KEY) return reject(STATUS.UNAVAILABLE)

  const rejection = checkRequest(request)
  if (rejection) return reject(rejection)
  const chat = parseChatRequest(await readJson(request))
  if (!chat) return reject(STATUS.BAD_REQUEST)
  if (isOverLimit(request)) return reject(STATUS.TOO_MANY)

  try {
    const signal = AbortSignal.timeout(TIMEOUT_MS)
    const products = await createCatalog(VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY)(signal)
    const reply = await answerQuestion(chat, {
      generate: createGemini(GEMINI_API_KEY, [GEMINI_MODEL || DEFAULT_MODEL, BACKUP_MODEL]),
      products,
      signal,
    })
    return Response.json(reply, { headers: { 'cache-control': 'no-store' } })
  } catch (error) {
    console.error('Assistant failed:', describeError(error))
    return reject(STATUS.BAD_GATEWAY)
  }
}
