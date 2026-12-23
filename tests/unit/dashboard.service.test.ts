import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { STOCK_STATUS } from '@/modules/catalog'
import { SAMPLE_PRODUCTS } from '@/modules/catalog/adapters/catalog.sample-data'
import {
  countStatus,
  dailyFlow,
  niceMax,
  stockValue,
  toRestock,
  valueByCategory,
} from '@/modules/inventory/dashboard.service'
import { REASON, type Movement, type ReasonId } from '@/modules/inventory/inventory.types'

const movement = (reason: ReasonId, delta: number, createdAt: Date): Movement => ({
  id: `${reason}-${delta}`,
  sku: 'AGV-101',
  reason,
  delta,
  stockAfter: 0,
  createdAt: createdAt.toISOString(),
})

describe('dailyFlow', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date(2026, 11, 22, 15) })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('groups units by local day, without counts or older days', () => {
    const movements = [
      movement(REASON.SUPPLIER, 20, new Date(2026, 11, 22, 0, 1)),
      movement(REASON.COUNT, -5, new Date(2026, 11, 22, 9)),
      movement(REASON.SALE, -3, new Date(2026, 11, 21, 23, 59)),
      movement(REASON.REPAIR, -2, new Date(2026, 11, 21, 8)),
      movement(REASON.SALE, -9, new Date(2026, 11, 19)),
    ]

    const days = dailyFlow(movements, 3)

    expect(days.map((day) => [day.date.getDate(), day.in, day.out])).toEqual([
      [20, 0, 0],
      [21, 0, 5],
      [22, 20, 0],
    ])
  })
})

describe('valueByCategory', () => {
  it('adds up to the total stock value, highest first', () => {
    const total = stockValue(SAMPLE_PRODUCTS)

    const values = valueByCategory(SAMPLE_PRODUCTS).map((item) => item.value)

    expect(values.reduce((sum, value) => sum + value, 0)).toBe(total)
    expect(values).toEqual([...values].sort((a, b) => b - a))
  })
})

describe('countStatus', () => {
  it('counts the products in each status', () => {
    const products = SAMPLE_PRODUCTS

    const counts = Object.fromEntries(countStatus(products).map(({ status, count }) => [status, count]))

    expect(counts).toEqual({ [STOCK_STATUS.AVAILABLE]: 10, [STOCK_STATUS.LOW]: 3, [STOCK_STATUS.OUT]: 2 })
  })
})

describe('toRestock', () => {
  it('lists low and sold out products, sold out first', () => {
    const products = SAMPLE_PRODUCTS

    const list = toRestock(products)

    expect(list).toHaveLength(5)
    expect(list.slice(0, 2).every((item) => item.stock === 0)).toBe(true)
  })
})

describe('niceMax', () => {
  it.each([
    [1, 2],
    [3, 4],
    [9, 10],
    [30, 40],
    [41, 100],
    [120, 200],
  ])('rounds %i up to %i', (highest, expected) => {
    const max = niceMax(highest)

    expect(max).toBe(expected)
  })
})
