import {
  MANUAL_REASONS,
  MAX_QUANTITY,
  MAX_STOCK,
  MOVEMENT,
  REASONS,
  type Movement,
  type MovementInput,
  type MovementType,
} from './inventory.types'

type StockChange = Pick<MovementInput, 'reason' | 'quantity'>

export const movementType = ({ reason }: Pick<Movement, 'reason'>) => REASONS[reason].type
export const reasonsFor = (type: MovementType) => MANUAL_REASONS.filter((reason) => REASONS[reason].type === type)

export const nextStock = (current: number, { reason, quantity }: StockChange) => {
  const type = REASONS[reason].type
  return type === MOVEMENT.IN ? current + quantity : type === MOVEMENT.OUT ? current - quantity : quantity
}

export const INVENTORY_ERROR = {
  INVALID_QUANTITY: 'INVALID_QUANTITY',
  INSUFFICIENT_STOCK: 'INSUFFICIENT_STOCK',
  NO_CHANGE: 'NO_CHANGE',
  PRODUCT_NOT_FOUND: 'PRODUCT_NOT_FOUND',
  REASON_NOT_FOUND: 'REASON_NOT_FOUND',
  TOO_MANY_MOVEMENTS: 'TOO_MANY_MOVEMENTS',
  UNKNOWN: 'UNKNOWN',
} as const
export type InventoryErrorCode = keyof typeof INVENTORY_ERROR

export class InventoryError extends Error {
  constructor(readonly code: InventoryErrorCode) {
    super(code)
  }
}

export const movementErrorCode = (current: number, change: StockChange): InventoryErrorCode | undefined => {
  const minimum = REASONS[change.reason].type === MOVEMENT.ADJUST ? 0 : 1
  if (!Number.isInteger(change.quantity) || change.quantity < minimum || change.quantity > MAX_QUANTITY)
    return INVENTORY_ERROR.INVALID_QUANTITY
  const next = nextStock(current, change)
  if (next < 0) return INVENTORY_ERROR.INSUFFICIENT_STOCK
  if (next > MAX_STOCK) return INVENTORY_ERROR.INVALID_QUANTITY
  if (next === current) return INVENTORY_ERROR.NO_CHANGE
  return undefined
}

const MESSAGE: Record<InventoryErrorCode, (stock: number) => string> = {
  INVALID_QUANTITY: () => 'Escriba una cantidad entera válida.',
  INSUFFICIENT_STOCK: (stock) => `No alcanza: solo hay ${stock} en existencia.`,
  NO_CHANGE: (stock) => `Ya hay ${stock} en existencia: no hay nada que ajustar.`,
  PRODUCT_NOT_FOUND: () => 'No encontramos este repuesto.',
  REASON_NOT_FOUND: () => 'Elija un motivo de la lista.',
  TOO_MANY_MOVEMENTS: () => 'Hay muchos movimientos en este momento. Espere un minuto e intente de nuevo.',
  UNKNOWN: () => 'No pudimos confirmar el movimiento. Revise las existencias antes de repetirlo.',
}

export const errorMessage = (code: InventoryErrorCode, stock: number) => MESSAGE[code](stock)
