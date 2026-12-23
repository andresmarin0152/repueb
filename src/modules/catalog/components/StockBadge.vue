<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from '@/shared/ui/AppIcon.vue'
import type { IconName } from '@/shared/ui/icons'
import { stockStatus } from '../catalog.service'
import { STATUS_LABEL, STOCK_STATUS, type Product, type StockStatus } from '../catalog.types'

const props = defineProps<{ product: Pick<Product, 'stock' | 'minStock'> }>()
const status = computed(() => stockStatus(props.product))
const LOOK: Record<StockStatus, { icon: IconName; color: string }> = {
  [STOCK_STATUS.AVAILABLE]: { icon: 'check', color: 'bg-[#1b7a4b]' },
  [STOCK_STATUS.LOW]: { icon: 'arrow-down', color: 'bg-[#b35c00]' },
  [STOCK_STATUS.OUT]: { icon: 'xmark', color: 'bg-out' },
}
</script>

<template>
  <span
    class="inline-flex h-8 w-max items-center gap-2 whitespace-nowrap rounded-full bg-white pl-1.5 pr-3 text-[0.84rem] font-semibold text-foreground shadow-[0_1px_3px_rgb(8_25_45/14%)] ring-1 ring-navy/10"
  >
    <span class="grid size-5 place-items-center rounded-full text-white" :class="LOOK[status].color"
      ><AppIcon :name="LOOK[status].icon" class="!size-2.5" /></span
    >{{ STATUS_LABEL[status] }}
  </span>
</template>
