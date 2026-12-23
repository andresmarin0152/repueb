export const MOVEMENT = { OUT: 'salida', IN: 'entrada', ADJUST: 'ajuste' } as const
export type MovementType = (typeof MOVEMENT)[keyof typeof MOVEMENT]
export const MOVEMENT_LABEL: Record<MovementType, string> = { salida: 'Salida', entrada: 'Entrada', ajuste: 'Ajuste' }

export const HISTORY_LIMIT = 5000

export const REASON = {
  OPENING: 'inventario-inicial',
  SUPPLIER: 'compra-proveedor',
  RETURN: 'devolucion',
  SALE: 'venta',
  PURCHASE: 'compra',
  REPAIR: 'mantenimiento',
  LOSS: 'dano',
  COUNT: 'conteo-fisico',
} as const
export type ReasonId = (typeof REASON)[keyof typeof REASON]

export const REASONS: Record<ReasonId, { label: string; type: MovementType }> = {
  'inventario-inicial': { label: 'Inventario inicial', type: MOVEMENT.IN },
  'compra-proveedor': { label: 'Compra a proveedor', type: MOVEMENT.IN },
  devolucion: { label: 'Devolución', type: MOVEMENT.IN },
  venta: { label: 'Venta', type: MOVEMENT.OUT },
  compra: { label: 'Compra', type: MOVEMENT.OUT },
  mantenimiento: { label: 'Mantenimiento', type: MOVEMENT.OUT },
  dano: { label: 'Daño o pérdida', type: MOVEMENT.OUT },
  'conteo-fisico': { label: 'Conteo físico', type: MOVEMENT.ADJUST },
}
export const MANUAL_REASONS: PublicReasonId[] = [
  REASON.SALE,
  REASON.REPAIR,
  REASON.LOSS,
  REASON.SUPPLIER,
  REASON.RETURN,
  REASON.COUNT,
]

export interface Movement {
  id: string
  sku: string
  reason: ReasonId
  delta: number
  stockAfter: number
  createdAt: string
}
export type PublicReasonId = Exclude<ReasonId, typeof REASON.OPENING>
export interface MovementInput {
  sku: string
  reason: PublicReasonId
  quantity: number
}

export const MAX_QUANTITY = 10_000
export const MAX_STOCK = 100_000
