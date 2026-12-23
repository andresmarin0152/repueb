import { createClient } from '@supabase/supabase-js'
import { afterAll, describe, expect, it } from 'vitest'
import type { Product } from '@/modules/catalog'
import { SAMPLE_PRODUCTS } from '@/modules/catalog/adapters/catalog.sample-data'
import { supabaseCatalogAdapter } from '@/modules/catalog/adapters/catalog.supabase.adapter'
import { supabaseInventoryAdapter } from '@/modules/inventory/adapters/inventory.supabase.adapter'
import { INVENTORY_ERROR } from '@/modules/inventory/inventory.service'
import { MOVEMENT, REASON, REASONS } from '@/modules/inventory/inventory.types'

const { VITE_SUPABASE_URL: url = '', VITE_SUPABASE_PUBLISHABLE_KEY: key = '' } = import.meta.env
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(url))
  throw new Error('Integration tests write data, so they only run against the local database. See README.md.')

const DATABASE_TYPE = { [MOVEMENT.IN]: 'in', [MOVEMENT.OUT]: 'out', [MOVEMENT.ADJUST]: 'adjustment' }
const PERMISSION_DENIED = '42501'
const FULFILLED = 'fulfilled'

const visitor = createClient(url, key, { auth: { persistSession: false } })
const { fetchMovements, registerMovement } = supabaseInventoryAdapter
const stockOf = async (sku: string) =>
  (await supabaseCatalogAdapter.fetchProducts()).find((item) => item.sku === sku)!.stock
const count = (sku: string, quantity: number) =>
  registerMovement({ sku, reason: REASON.COUNT, quantity }).catch(() => undefined)

const restoreStock = async () => {
  for (const { sku, stock } of SAMPLE_PRODUCTS) await count(sku, stock)
}

afterAll(restoreStock)

const inOrder = (products: Product[]) =>
  products
    .map((item) => ({ ...item, equipment: [...item.equipment].sort(), symptoms: [...item.symptoms].sort() }))
    .sort((a, b) => a.sku.localeCompare(b.sku))

describe('reading', () => {
  it('returns the same catalog as the sample adapter', async () => {
    await restoreStock()

    const products = await supabaseCatalogAdapter.fetchProducts()

    expect(inOrder(products)).toEqual(inOrder(SAMPLE_PRODUCTS))
  })

  it('knows the same reasons as the app', async () => {
    const expected = Object.entries(REASONS).map(([slug, { label, type }]) => ({
      slug,
      name: label,
      type: DATABASE_TYPE[type],
    }))

    const { data } = await visitor.from('movement_reasons').select('slug, name, type')

    expect(data).toHaveLength(expected.length)
    expect(data).toEqual(expect.arrayContaining(expected))
  })
})

describe('registering movements', () => {
  it('lowers the stock and leaves a trace', async () => {
    const sku = 'SEL-402'
    const before = await stockOf(sku)

    const saved = await registerMovement({ sku, reason: REASON.PURCHASE, quantity: 2 })

    const [latest] = await fetchMovements()
    expect(saved).toMatchObject({ sku, reason: REASON.PURCHASE, delta: -2, stockAfter: before - 2 })
    expect(latest).toEqual(saved)
    expect(await stockOf(sku)).toBe(before - 2)
  })

  it.each([
    [INVENTORY_ERROR.INSUFFICIENT_STOCK, { sku: 'SEC-502', reason: REASON.SALE, quantity: 1 }],
    [INVENTORY_ERROR.INVALID_QUANTITY, { sku: 'SEL-402', reason: REASON.SALE, quantity: 0 }],
    [INVENTORY_ERROR.INVALID_QUANTITY, { sku: 'SEL-402', reason: REASON.SUPPLIER, quantity: 10_001 }],
    [INVENTORY_ERROR.NO_CHANGE, { sku: 'SEC-502', reason: REASON.COUNT, quantity: 0 }],
    [INVENTORY_ERROR.PRODUCT_NOT_FOUND, { sku: 'ZZZ-999', reason: REASON.SALE, quantity: 1 }],
  ])('rejects with %s', async (code, input) => {
    const saving = registerMovement(input)

    await expect(saving).rejects.toMatchObject({ code })
  })

  it('sells the last unit only once when several people buy together', async () => {
    const sku = 'CON-301'
    await count(sku, 1)
    const buy = () => registerMovement({ sku, reason: REASON.PURCHASE, quantity: 1 })

    const results = await Promise.allSettled([buy(), buy(), buy()])

    expect(results.filter((item) => item.status === FULFILLED)).toHaveLength(1)
    expect(await stockOf(sku)).toBe(0)
  })
})

describe('security', () => {
  it('a visitor cannot use the reason reserved for the opening stock', async () => {
    const movement = { p_sku: 'SEL-402', p_reason: REASON.OPENING, p_quantity: 1 }

    const { error } = await visitor.rpc('register_stock_movement', movement)

    expect(error?.message).toBe(INVENTORY_ERROR.REASON_NOT_FOUND)
  })

  it.each<[string, Record<string, unknown>]>([
    ['categories', { name: 'X' }],
    ['products', { price_cop: 1 }],
    ['movement_reasons', { name: 'X' }],
    ['stock_movements', { quantity: 999 }],
  ])('a visitor cannot write to %s', async (tableName, change) => {
    const table = () => visitor.from(tableName)

    const attempts = await Promise.all([
      table().insert(change),
      table().update(change).eq('id', 1),
      table().delete().eq('id', 1),
    ])

    expect(attempts.map(({ error }) => error?.code)).toEqual([PERMISSION_DENIED, PERMISSION_DENIED, PERMISSION_DENIED])
  })
})
