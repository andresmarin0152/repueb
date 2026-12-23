import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { chatApi } from './vite.chat-api.ts'
import { productionCheck } from './vite.production.ts'
import vercel from './vercel.json' with { type: 'json' }

const PRODUCTION_HEADERS = Object.fromEntries(
  vercel.headers.flatMap(({ headers }) => headers.map(({ key, value }) => [key, value])),
)

export default defineConfig({
  plugins: [vue(), tailwindcss(), chatApi(), productionCheck()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  preview: { headers: PRODUCTION_HEADERS },
})
