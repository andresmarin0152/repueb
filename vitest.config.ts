import { readFileSync } from 'node:fs'
import { parseEnv } from 'node:util'
import { mergeConfig } from 'vite'
import { defineConfig } from 'vitest/config'
import viteConfig from './vite.config.ts'

const LOCAL_DATABASE = parseEnv(readFileSync('.env.example', 'utf8')) as Record<string, string>
const PROJECT = { UNIT: 'unit', SERVER: 'server', INTEGRATION: 'integration' }

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      coverage: {
        include: ['src/modules/**/*.ts', 'api/**/*.ts'],
        exclude: ['**/index.ts', '**/*.supabase.adapter.ts'],
      },
      projects: [
        {
          extends: true,
          test: {
            name: PROJECT.UNIT,
            include: ['tests/unit/**/*.test.ts'],
            environment: 'happy-dom',
            env: { VITE_DATA_SOURCE: 'sample', VITE_ASSISTANT: 'rules' },
          },
        },
        { extends: true, test: { name: PROJECT.SERVER, include: ['tests/api/**/*.test.ts'], environment: 'node' } },
        {
          extends: true,
          test: {
            name: PROJECT.INTEGRATION,
            include: ['tests/integration/**/*.test.ts'],
            environment: 'node',
            fileParallelism: false,
            env: LOCAL_DATABASE,
          },
        },
      ],
    },
  }),
)
