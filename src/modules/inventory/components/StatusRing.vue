<script setup lang="ts">
import { computed, ref } from 'vue'
import { STATUS_LABEL, STOCK_STATUS, type StockStatus } from '@/modules/catalog'
import { ROUTE } from '@/shared/config/routes'
import AppIcon from '@/shared/ui/AppIcon.vue'
import type { IconName } from '@/shared/ui/icons'

const props = defineProps<{ items: { status: StockStatus; count: number }[] }>()
const LOOK: Record<StockStatus, { color: string; icon: IconName }> = {
  [STOCK_STATUS.AVAILABLE]: { color: '#23875a', icon: 'check' },
  [STOCK_STATUS.LOW]: { color: '#d98414', icon: 'arrow-down' },
  [STOCK_STATUS.OUT]: { color: '#a1231b', icon: 'xmark' },
}
const GAP = 1.2
const total = computed(() => props.items.reduce((sum, item) => sum + item.count, 0))
const active = ref<StockStatus | null>(null)
const center = computed(() => props.items.find((item) => item.status === active.value))
const arcs = computed(() => {
  let start = 0
  return props.items
    .filter((item) => item.count)
    .map((item) => {
      const size = (item.count / total.value) * 100
      const arc = { ...item, dash: `${Math.max(0.1, size - GAP)} 100`, offset: -start }
      start += size
      return arc
    })
})
</script>

<template>
  <div class="flex h-full flex-col">
    <h2 class="text-xl">Estado del catálogo</h2>
    <div class="my-auto flex flex-wrap items-center justify-center gap-x-7 gap-y-5 pt-5">
      <div class="relative size-44 shrink-0">
        <svg viewBox="0 0 42 42" class="turn size-full" aria-hidden="true">
          <circle
            v-for="arc in arcs"
            :key="arc.status"
            cx="21"
            cy="21"
            r="15.9155"
            fill="none"
            pathLength="100"
            :stroke="LOOK[arc.status].color"
            :stroke-width="active === arc.status ? 6.2 : 5"
            :stroke-dasharray="arc.dash"
            :stroke-dashoffset="arc.offset"
            class="transition-[stroke-width,opacity] duration-200"
            :opacity="active && active !== arc.status ? 0.35 : 1"
            @mouseenter="active = arc.status"
            @mouseleave="active = null"
          />
        </svg>
        <span class="pointer-events-none absolute inset-0 grid place-content-center text-center"
          ><strong class="text-4xl font-bold tracking-tight">{{ center?.count ?? total }}</strong
          ><span class="text-sm text-muted-foreground">{{
            center ? STATUS_LABEL[center.status] : 'repuestos'
          }}</span></span
        >
      </div>
      <ul class="grid min-w-44 flex-1 gap-1">
        <li v-for="item in items" :key="item.status">
          <RouterLink
            :to="{ name: ROUTE.INVENTORY, query: { estado: item.status } }"
            class="flex min-h-11 items-center gap-3 rounded-lg px-2 transition-colors hover:bg-secondary"
            @mouseenter="active = item.status"
            @mouseleave="active = null"
            @focus="active = item.status"
            @blur="active = null"
            ><span
              class="grid size-6 place-items-center rounded-full text-white"
              :style="{ background: LOOK[item.status].color }"
              ><AppIcon :name="LOOK[item.status].icon" class="size-2.5" /></span
            >{{ STATUS_LABEL[item.status] }}<strong class="num ml-auto">{{ item.count }}</strong></RouterLink
          >
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.turn {
  transform: rotate(-90deg);
  animation: turn 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) backwards;
}
@keyframes turn {
  from {
    transform: rotate(-210deg);
    opacity: 0;
  }
}
</style>
