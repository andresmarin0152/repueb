import { afterEach, describe, expect, it, vi } from 'vitest'
import { createClient } from '@supabase/supabase-js'
import { HISTORY_LIMIT } from '@/modules/inventory/inventory.types'
import { supabaseInventoryAdapter } from '@/modules/inventory/adapters/inventory.supabase.adapter'

const TOTAL = 1200
let history: { id: number }[] = []
const rows = (total: number) =>
  Array.from({ length: total }, (_, i) => ({
    id: total - i,
    sku: 'AGV-101',
    reason: 'compra',
    quantity: -1,
    stock_after: 1,
    created_at: '2026-12-22T10:00:00Z',
  }))
const database = vi.fn(async (input: RequestInfo | URL) => {
  const query = new URL(String(input)).searchParams
  const before = Number(query.get('id')!.replace('lt.', ''))
  const page = history.filter((row) => row.id < before).slice(0, Number(query.get('limit')))
  return new Response(JSON.stringify(page), { headers: { 'content-type': 'application/json' } })
})

vi.mock('@/shared/lib/supabase', () => ({
  supabase: async () => createClient('https://repueb.test', 'sb_publishable_XXXX', { global: { fetch: database } }),
  timeLimit: () => new AbortController().signal,
}))

afterEach(() => {
  vi.clearAllMocks()
})

describe('supabaseInventoryAdapter', () => {
  it('reads the whole history, not only the first page', async () => {
    history = rows(TOTAL)

    const movements = await supabaseInventoryAdapter.fetchMovements()

    expect(new Set(movements.map((movement) => movement.id)).size).toBe(TOTAL)
    expect(movements[0].id).toBe(String(TOTAL))
  })

  it('stops reading at the limit', async () => {
    history = rows(HISTORY_LIMIT + TOTAL)

    const movements = await supabaseInventoryAdapter.fetchMovements()

    expect(movements).toHaveLength(HISTORY_LIMIT)
  })
})
