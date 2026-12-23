import type { IncomingMessage } from 'node:http'
import { Readable } from 'node:stream'
import { loadEnv, type Plugin } from 'vite'
import { CHAT_PATH } from './api/_assistant/contract.ts'

const FUNCTION_FILE = '/api/chat.ts'
const METHOD_NOT_ALLOWED = 405

const toRequest = (message: IncomingMessage) => {
  const headers = new Headers(
    Object.entries(message.headers).flatMap(([name, value]) => (typeof value === 'string' ? [[name, value]] : [])),
  )
  return new Request(`http://${message.headers.host}${CHAT_PATH}`, {
    method: 'POST',
    headers,
    body: Readable.toWeb(message) as ReadableStream,
    duplex: 'half',
  } as RequestInit)
}

export const chatApi = (): Plugin => ({
  name: 'repueb-chat-api',
  apply: 'serve',
  configureServer: (server) => {
    server.middlewares.use(CHAT_PATH, async (message, response, next) => {
      if (message.method !== 'POST') return response.writeHead(METHOD_NOT_ALLOWED).end()
      try {
        Object.assign(process.env, loadEnv(server.config.mode, server.config.root, ['GEMINI_', 'VITE_']))
        const { POST } = (await server.ssrLoadModule(FUNCTION_FILE)) as typeof import('./api/chat.ts')
        const result = await POST(toRequest(message))
        response.writeHead(result.status, Object.fromEntries(result.headers)).end(await result.text())
      } catch (error) {
        next(error)
      }
    })
  },
})
