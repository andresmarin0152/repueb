<script setup lang="ts">
import { PartPhoto, useCatalog } from '@/modules/catalog'
import { formatDate } from '@/shared/lib/format'
import AppIcon from '@/shared/ui/AppIcon.vue'
import type { IconName } from '@/shared/ui/icons'
import { movementType } from '../inventory.service'
import { MOVEMENT, REASONS, type Movement, type MovementType } from '../inventory.types'

defineProps<{ movements: Movement[] }>()
const { findProduct } = useCatalog()
const LOOK: Record<MovementType, { icon: IconName; style: string }> = {
  [MOVEMENT.IN]: { icon: 'arrow-down', style: 'bg-[#1f6fb5]' },
  [MOVEMENT.OUT]: { icon: 'arrow-up', style: 'bg-primary' },
  [MOVEMENT.ADJUST]: { icon: 'sliders', style: 'bg-[#526173]' },
}
</script>

<template>
  <TransitionGroup
    tag="ul"
    enter-active-class="transition duration-500"
    enter-from-class="-translate-y-3 opacity-0"
    class="divide-y"
  >
    <li v-for="item in movements" :key="item.id" class="flex items-center gap-3.5 py-3.5">
      <span class="relative shrink-0"
        ><span class="tile block size-12 rounded-xl p-1.5"
          ><PartPhoto v-if="findProduct(item.sku)" :photo="findProduct(item.sku)!.photo" class="size-full" /></span
        ><span
          class="absolute -bottom-1 -right-1 grid size-5.5 place-items-center rounded-full text-white ring-2 ring-white"
          :class="LOOK[movementType(item)].style"
          ><AppIcon :name="LOOK[movementType(item)].icon" class="size-2.5" /></span
      ></span>
      <span class="min-w-0 flex-1"
        ><span class="line-clamp-2 font-medium leading-snug">{{ findProduct(item.sku)?.name ?? item.sku }}</span
        ><span class="block text-sm text-muted-foreground"
          >{{ REASONS[item.reason].label }}<span class="num block">{{ formatDate(item.createdAt) }}</span></span
        ></span
      >
      <span class="num shrink-0 text-right"
        ><strong class="block text-lg">{{ item.delta > 0 ? '+' : '' }}{{ item.delta }}</strong
        ><span class="text-sm text-muted-foreground">Quedan {{ item.stockAfter }}</span></span
      >
    </li>
  </TransitionGroup>
</template>
