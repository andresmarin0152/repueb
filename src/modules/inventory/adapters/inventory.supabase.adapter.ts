import { supabase, timeLimit } from '@/shared/lib/supabase'
import { INVENTORY_ERROR, InventoryError, type InventoryErrorCode } from '../inventory.service'
import type { Movement, ReasonId } from '../inventory.types'
import type { InventoryAdapter } from './inventory.adapter'

interface MovementRow {
  id: number
  sku: string
  reason: ReasonId
  quantity: number
  stock_after: number
  created_at: string
}

const VIEW = 'stock_movement_history'
const REGISTER = 'register_stock_movement'
const HISTORY_LIMIT = 200

const toMovement = (row: MovementRow): Movement => ({
  id: String(row.id),
  sku: row.sku,
  reason: row.reason,
  delta: row.quantity,
  stockAfter: row.stock_after,
  createdAt: row.created_at,
})

const isKnownCode = (code: string): code is InventoryErrorCode => code in INVENTORY_ERROR

export const supabaseInventoryAdapter: InventoryAdapter = {
  fetchMovements: async () => {
    const { data, error } = await (
      await supabase()
    )
      .from(VIEW)
      .select()
      .order('id', { ascending: false })
      .limit(HISTORY_LIMIT)
      .abortSignal(timeLimit())
      .overrideTypes<MovementRow[], { merge: false }>()
    if (error) throw error
    return data.map(toMovement)
  },
  registerMovement: async ({ sku, reason, quantity }) => {
    const { data, error } = await (
      await supabase()
    )
      .rpc(REGISTER, { p_sku: sku, p_reason: reason, p_quantity: quantity })
      .abortSignal(timeLimit())
      .single<MovementRow>()
    if (error) throw new InventoryError(isKnownCode(error.message) ? error.message : INVENTORY_ERROR.UNKNOWN)
    return toMovement(data)
  },
}
