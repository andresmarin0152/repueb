import { describe, expect, it } from 'vitest'
import vercel from '../../vercel.json'
import { productionProblems } from '../../vite.production'

const allowedUrl = JSON.stringify(vercel).match(/https:\/\/[a-z]+\.supabase\.co/)![0]
const COMPLETE = {
  VITE_DATA_SOURCE: 'supabase',
  VITE_ASSISTANT: 'gemini',
  VITE_SUPABASE_URL: allowedUrl,
  VITE_SUPABASE_PUBLISHABLE_KEY: 'public',
  GEMINI_API_KEY: 'secret',
}

describe('productionProblems', () => {
  it('accepts complete settings', () => {
    const problems = productionProblems(COMPLETE)

    expect(problems).toEqual([])
  })

  it.each([
    ['sample data', { VITE_DATA_SOURCE: undefined }, 'VITE_DATA_SOURCE'],
    ['the rules assistant', { VITE_ASSISTANT: 'rules' }, 'VITE_ASSISTANT'],
    ['no Gemini key', { GEMINI_API_KEY: '' }, 'GEMINI_API_KEY'],
    ['another database', { VITE_SUPABASE_URL: 'https://other.supabase.co' }, 'VITE_SUPABASE_URL'],
  ])('stops a deployment with %s', (_case, change, name) => {
    const problems = productionProblems({ ...COMPLETE, ...change })

    expect(problems).toEqual([expect.stringContaining(name)])
  })
})
