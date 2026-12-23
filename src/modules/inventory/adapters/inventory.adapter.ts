import { pickAdapter } from '@/shared/config/data-source'
import type { Movement, MovementInput } from '../inventory.types'
import { sampleInventoryAdapter } from './inventory.sample.adapter'
import { supabaseInventoryAdapter } from './inventory.supabase.adapter'

export interface InventoryAdapter {
  fetchMovements: () => Promise<Movement[]>
  registerMovement: (input: MovementInput) => Promise<Movement>
}

export const inventoryAdapter = pickAdapter<InventoryAdapter>({
  sample: sampleInventoryAdapter,
  supabase: supabaseInventoryAdapter,
})
