import { InventoryError, movementErrorCode, nextStock } from '../inventory.service'
import type { InventoryAdapter } from './inventory.adapter'
import { sampleMovements } from './inventory.sample-data'

let history = sampleMovements()

export const sampleInventoryAdapter: InventoryAdapter = {
  fetchMovements: async () => [...history],
  registerMovement: async ({ sku, reason, quantity }) => {
    const latest = history.find((item) => item.sku === sku)
    if (!latest) throw new InventoryError('PRODUCT_NOT_FOUND')
    const error = movementErrorCode(latest.stockAfter, { reason, quantity })
    if (error) throw new InventoryError(error)
    const stockAfter = nextStock(latest.stockAfter, { reason, quantity })
    const movement = {
      id: crypto.randomUUID(),
      sku,
      reason,
      delta: stockAfter - latest.stockAfter,
      stockAfter,
      createdAt: new Date().toISOString(),
    }
    history = [movement, ...history]
    return movement
  },
}
