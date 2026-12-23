import { describe, expect, it } from 'vitest'
import {
  errorMessage,
  INVENTORY_ERROR,
  movementErrorCode,
  movementType,
  nextStock,
  reasonsFor,
} from '@/modules/inventory/inventory.service'
import { MAX_QUANTITY, MAX_STOCK, MOVEMENT, REASON } from '@/modules/inventory/inventory.types'

describe('nextStock', () => {
  it.each([
    ['adds entries', REASON.SUPPLIER, 14],
    ['subtracts exits', REASON.SALE, 6],
    ['replaces the stock with a count', REASON.COUNT, 4],
  ])('%s', (_case, reason, expected) => {
    const currentStock = 10

    const stock = nextStock(currentStock, { reason, quantity: 4 })

    expect(stock).toBe(expected)
  })
})

describe('movementErrorCode', () => {
  it.each([0, -1, 1.5, Number.NaN, MAX_QUANTITY + 1])('rejects %d as a quantity', (quantity) => {
    const entry = { reason: REASON.SUPPLIER, quantity }

    const code = movementErrorCode(10, entry)

    expect(code).toBe(INVENTORY_ERROR.INVALID_QUANTITY)
  })

  it.each([
    ['allows selling every unit left', REASON.SALE, 3, undefined],
    ['never lets stock go below zero', REASON.SALE, 4, INVENTORY_ERROR.INSUFFICIENT_STOCK],
    ['accepts a count of zero', REASON.COUNT, 0, undefined],
    ['rejects a count that changes nothing', REASON.COUNT, 3, INVENTORY_ERROR.NO_CHANGE],
  ])('%s', (_case, reason, quantity, expected) => {
    const currentStock = 3

    const code = movementErrorCode(currentStock, { reason, quantity })

    expect(code).toBe(expected)
  })
})

describe('stock limit', () => {
  it('rejects an entry that exceeds the maximum stock', () => {
    const entry = { reason: REASON.SUPPLIER, quantity: 1 }

    const code = movementErrorCode(MAX_STOCK, entry)

    expect(code).toBe(INVENTORY_ERROR.INVALID_QUANTITY)
  })
})

describe('errorMessage', () => {
  it('tells the user how many units are left', () => {
    const currentStock = 3

    const message = errorMessage(INVENTORY_ERROR.INSUFFICIENT_STOCK, currentStock)

    expect(message).toBe('No alcanza: solo hay 3 en existencia.')
  })
})

describe('reasons', () => {
  it.each([
    [REASON.PURCHASE, MOVEMENT.OUT],
    [REASON.OPENING, MOVEMENT.IN],
    [REASON.COUNT, MOVEMENT.ADJUST],
  ])('%s is recorded as %s', (reason, expected) => {
    const movement = { reason }

    const type = movementType(movement)

    expect(type).toBe(expected)
  })

  it('offers the administrator only manual ones, for every type', () => {
    const types = Object.values(MOVEMENT)

    const reasonsByType = types.map(reasonsFor)

    expect(reasonsByType.every((reasons) => reasons.length > 0)).toBe(true)
    expect(reasonsByType.flat()).not.toContain(REASON.PURCHASE)
    expect(reasonsByType.flat()).not.toContain(REASON.OPENING)
  })
})
