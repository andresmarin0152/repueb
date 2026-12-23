import type { Plugin } from 'vite'
import vercel from './vercel.json' with { type: 'json' }

const EXPECTED = { VITE_DATA_SOURCE: 'supabase', VITE_ASSISTANT: 'gemini' }
const REQUIRED = ['VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY', 'GEMINI_API_KEY']
const CONTENT_SECURITY_POLICY = JSON.stringify(vercel.headers)

type Environment = Record<string, string | undefined>

export const productionProblems = (env: Environment): string[] => [
  ...Object.entries(EXPECTED)
    .filter(([name, value]) => env[name] !== value)
    .map(([name, value]) => `${name} must be "${value}"`),
  ...REQUIRED.filter((name) => !env[name]).map((name) => `${name} is missing`),
  ...(env.VITE_SUPABASE_URL && !CONTENT_SECURITY_POLICY.includes(`${env.VITE_SUPABASE_URL.replace(/\/$/, '')};`)
    ? ['VITE_SUPABASE_URL is not allowed by the policy in vercel.json']
    : []),
]

export const productionCheck = (): Plugin => ({
  name: 'production-check',
  apply: 'build',
  buildStart() {
    const problems = process.env.VERCEL ? productionProblems(process.env) : []
    if (problems.length) this.error(`This deployment would not work:\n- ${problems.join('\n- ')}`)
  },
})
