<script setup lang="ts">
import { computed, ref } from 'vue'
import { PartPhoto, useCatalog } from '@/modules/catalog'
import { ROUTE } from '@/shared/config/routes'
import { formatUnits } from '@/shared/lib/format'
import AppIcon from '@/shared/ui/AppIcon.vue'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover'
import { toRestock } from '../dashboard.service'

const { products } = useCatalog()
const open = ref(false)
const alerts = computed(() => toRestock(products.value))
</script>

<template>
  <Popover v-model:open="open">
    <PopoverTrigger
      class="relative grid size-11 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
      :aria-label="`Avisos: ${alerts.length} repuestos por reponer`"
    >
      <AppIcon name="bell" /><span
        v-if="alerts.length"
        class="num absolute -right-0.5 -top-0.5 grid size-5 place-items-center rounded-full bg-primary text-xs font-bold"
        >{{ alerts.length }}</span
      >
    </PopoverTrigger>
    <PopoverContent align="end" :side-offset="10" class="w-[21rem] max-w-[calc(100vw-1.5rem)] rounded-2xl p-2">
      <h2 class="px-3 pb-2 pt-2.5 text-lg">Por reponer</h2>
      <ul class="max-h-[60dvh] overflow-y-auto">
        <li v-for="item in alerts" :key="item.sku">
          <RouterLink
            :to="{ name: ROUTE.PRODUCT, params: { sku: item.sku } }"
            class="flex items-center gap-3 rounded-xl p-2.5 -outline-offset-3 hover:bg-accent"
            @click="open = false"
            ><span class="tile size-11 shrink-0 rounded-lg p-1"
              ><PartPhoto :photo="item.photo" class="size-full" /></span
            ><span class="min-w-0"
              ><span class="block truncate font-medium">{{ item.name }}</span
              ><span class="text-sm" :class="item.stock ? 'text-low' : 'text-out'"
                >{{ item.stock ? `Quedan ${formatUnits(item.stock)}` : 'Agotado' }}, mínimo {{ item.minStock }}</span
              ></span
            ></RouterLink
          >
        </li>
      </ul>
      <p v-if="!alerts.length" class="p-3 text-muted-foreground">Todo está por encima del mínimo.</p>
    </PopoverContent>
  </Popover>
</template>
