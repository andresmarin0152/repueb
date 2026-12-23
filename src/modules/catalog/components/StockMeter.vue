<script setup lang="ts">
import { computed } from 'vue'
import { stockStatus } from '../catalog.service'
import { STOCK_STATUS, type Product, type StockStatus } from '../catalog.types'

const FULL_FACTOR = 3
const props = defineProps<{ product: Pick<Product, 'stock' | 'minStock'> }>()
const full = computed(() => props.product.minStock * FULL_FACTOR)
const COLOR: Record<StockStatus, string> = {
  [STOCK_STATUS.AVAILABLE]: 'bg-[#23875a]',
  [STOCK_STATUS.LOW]: 'bg-[#d98414]',
  [STOCK_STATUS.OUT]: 'bg-out',
}
</script>

<template>
  <div
    class="relative h-2 rounded-full bg-secondary"
    role="img"
    :aria-label="`${product.stock} en existencia, mínimo ${product.minStock}`"
  >
    <div
      class="grow h-full rounded-full transition-[width] duration-500"
      :class="COLOR[stockStatus(product)]"
      :style="{ width: `${Math.min(100, (product.stock / full) * 100)}%` }"
    />
    <span
      class="absolute -top-1 h-4 w-0.5 rounded bg-foreground/60"
      :style="{ left: `${100 / FULL_FACTOR}%` }"
      title="Stock mínimo"
    />
  </div>
</template>
