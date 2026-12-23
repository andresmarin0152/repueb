import { computed, ref } from 'vue'
import { useCatalog } from '@/modules/catalog'
import { inventoryAdapter } from './adapters/inventory.adapter'
import { errorMessage, INVENTORY_ERROR, InventoryError, movementErrorCode } from './inventory.service'
import { HISTORY_LIMIT, type Movement, type MovementInput } from './inventory.types'

const movements = ref<Movement[]>([])
const failed = ref(false)
const isPartial = computed(() => movements.value.length >= HISTORY_LIMIT)
let request: Promise<void> | undefined

const load = async () => {
  failed.value = false
  try {
    movements.value = await inventoryAdapter.fetchMovements()
  } catch {
    failed.value = true
  }
}

const reloadMovements = async () => {
  if (!request) return
  movements.value = await inventoryAdapter.fetchMovements()
}

export const useInventory = () => {
  const { findProduct, refreshStock } = useCatalog()
  const loadHistory = () => {
    request ??= load()
  }
  const retry = () => {
    request = load()
  }

  const register = async (input: MovementInput) => {
    const product = findProduct(input.sku)
    if (!product) return errorMessage(INVENTORY_ERROR.PRODUCT_NOT_FOUND, 0)
    const invalid = movementErrorCode(product.stock, input)
    if (invalid) return errorMessage(invalid, product.stock)
    try {
      const movement = await inventoryAdapter.registerMovement(input)
      product.stock = movement.stockAfter
      movements.value.unshift(movement)
      return ''
    } catch (error) {
      const code = error instanceof InventoryError ? error.code : INVENTORY_ERROR.UNKNOWN
      const updated = Promise.allSettled([refreshStock(), reloadMovements()])
      if (code !== INVENTORY_ERROR.UNKNOWN) await updated
      return errorMessage(code, product.stock)
    }
  }
  return { movements, isPartial, failed, loadHistory, retry, register }
}
