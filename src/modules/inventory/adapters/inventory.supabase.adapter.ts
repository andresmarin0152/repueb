import { supabase, timeLimit } from '@/shared/lib/supabase'
import { INVENTORY_ERROR, InventoryError, type InventoryErrorCode } from '../inventory.service'
import { HISTORY_LIMIT, type Movement, type ReasonId } from '../inventory.types'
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
const HISTORY_PAGE = 500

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
    const client = await supabase()
    const signal = timeLimit()
    const movements: Movement[] = []
    let before = Number.MAX_SAFE_INTEGER
    while (movements.length < HISTORY_LIMIT) {
      const { data, error } = await client
        .from(VIEW)
        .select()
        .lt('id', before)
        .order('id', { ascending: false })
        .limit(HISTORY_PAGE)
        .abortSignal(signal)
        .overrideTypes<MovementRow[], { merge: false }>()
      if (error) throw error
      movements.push(...data.map(toMovement))
      if (data.length < HISTORY_PAGE) break
      before = data[data.length - 1].id
    }
    return movements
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
