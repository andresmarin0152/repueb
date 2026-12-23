import { SAMPLE_PRODUCTS } from '@/modules/catalog/adapters/catalog.sample-data'
import { REASON, type Movement, type ReasonId } from '../inventory.types'

const DAY_MS = 86_400_000
const OPENING_DAYS_AGO = 30
const { SUPPLIER, SALE, REPAIR, COUNT, OPENING } = REASON

const ROWS: [daysAgo: number, sku: string, reason: ReasonId, delta: number][] = [
  [0.03, 'AGV-103', SUPPLIER, 20],
  [0.09, 'SEC-502', SALE, -1],
  [0.9, 'TRA-203', COUNT, -2],
  [1.04, 'SEL-402', SUPPLIER, 25],
  [1.3, 'SEC-501', SALE, -4],
  [2, 'TRA-204', REPAIR, -3],
  [2.2, 'TRA-202', SALE, -6],
  [3.1, 'CON-302', REPAIR, -2],
  [3.3, 'AGV-101', SALE, -2],
  [4.1, 'TRA-202', SUPPLIER, 30],
  [4.4, 'SEL-401', REPAIR, -5],
  [5.2, 'SEC-501', SUPPLIER, 16],
  [5.3, 'AGV-103', SALE, -7],
  [6.1, 'SEL-402', SALE, -9],
  [7.2, 'CON-303', SUPPLIER, 8],
  [7.4, 'TRA-204', SALE, -4],
  [8.1, 'AGV-102', SUPPLIER, 3],
  [8.3, 'TRA-202', SALE, -11],
  [9.2, 'AGV-104', REPAIR, -2],
  [9.4, 'SEL-401', SALE, -6],
  [10.1, 'SEC-502', SALE, -1],
  [10.2, 'CON-302', SUPPLIER, 12],
  [11.2, 'SEC-501', SALE, -8],
  [12.1, 'TRA-203', SUPPLIER, 4],
  [12.3, 'TRA-203', SALE, -4],
]

const toMovement = (
  id: string,
  daysAgo: number,
  sku: string,
  reason: ReasonId,
  delta: number,
  stockAfter: number,
): Movement => ({
  id,
  sku,
  reason,
  delta,
  stockAfter,
  createdAt: new Date(Date.now() - daysAgo * DAY_MS).toISOString(),
})

export const sampleMovements = (): Movement[] => {
  const stock = new Map(SAMPLE_PRODUCTS.map((product) => [product.sku, product.stock]))
  const recent = ROWS.map(([daysAgo, sku, reason, delta], i) => {
    const stockAfter = stock.get(sku) ?? 0
    stock.set(sku, stockAfter - delta)
    return toMovement(`sample-${ROWS.length - i}`, daysAgo, sku, reason, delta, stockAfter)
  })
  const opening = [...stock].map(([sku, quantity]) =>
    toMovement(`opening-${sku}`, OPENING_DAYS_AGO, sku, OPENING, quantity, quantity),
  )
  return [...recent, ...opening]
}
