import { describe, expect, it } from 'vitest'
import { toProduct, type ProductRow } from '@/modules/catalog/adapters/catalog.mapper'
import { SAMPLE_PRODUCTS } from '@/modules/catalog/adapters/catalog.sample-data'
import { sampleInventoryAdapter } from '@/modules/inventory/adapters/inventory.sample.adapter'
import { sampleMovements } from '@/modules/inventory/adapters/inventory.sample-data'
import { INVENTORY_ERROR } from '@/modules/inventory/inventory.service'
import { REASON } from '@/modules/inventory/inventory.types'

describe('toProduct', () => {
  it('maps a database row to the product the app uses', () => {
    const row: ProductRow = {
      sku: 'AAA-001',
      name: 'Pieza',
      category: 'sellos',
      photo_key: 'reten',
      price_cop: 1000,
      stock: 2,
      min_stock: 1,
      description: 'Prueba',
      machines: [
        { type: 'washer', capacity_kg: 20 },
        { type: 'dryer', capacity_kg: 50 },
      ],
      specifications: [{ name: 'Material', value: 'Caucho' }],
      symptoms: ['gotea'],
    }

    const product = toProduct(row)

    expect(product).toEqual({
      sku: 'AAA-001',
      name: 'Pieza',
      category: 'sellos',
      photo: 'reten',
      price: 1000,
      stock: 2,
      minStock: 1,
      description: 'Prueba',
      equipment: ['lavadora-20', 'secadora-50'],
      specs: [['Material', 'Caucho']],
      symptoms: ['gotea'],
    })
  })
})

describe('sampleMovements', () => {
  it('add up to the stock of every product and never go below zero', () => {
    const expected = Object.fromEntries(SAMPLE_PRODUCTS.map(({ sku, stock }) => [sku, stock]))

    const movements = sampleMovements()

    const totals: Record<string, number> = {}
    for (const { sku, delta } of movements) totals[sku] = (totals[sku] ?? 0) + delta
    expect(totals).toEqual(expected)
    expect(movements.every((item) => item.stockAfter >= 0)).toBe(true)
  })
})

describe('sampleInventoryAdapter', () => {
  it('records a purchase at the top of the history', async () => {
    const purchase = { sku: 'CON-301', reason: REASON.PURCHASE, quantity: 2 }

    const saved = await sampleInventoryAdapter.registerMovement(purchase)

    const [latest] = await sampleInventoryAdapter.fetchMovements()
    expect(saved).toMatchObject({ delta: -2, stockAfter: 1 })
    expect(latest).toEqual(saved)
  })

  it('rejects a purchase larger than the stock', async () => {
    const purchase = { sku: 'SEC-502', reason: REASON.PURCHASE, quantity: 1 }

    const saving = sampleInventoryAdapter.registerMovement(purchase)

    await expect(saving).rejects.toMatchObject({ code: INVENTORY_ERROR.INSUFFICIENT_STOCK })
  })
})
