<script setup lang="ts">
import { computed } from 'vue'
import { ROUTE } from '@/shared/config/routes'
import { formatPrice } from '@/shared/lib/format'
import { vSlide } from '@/shared/lib/scroll-motion'
import type { Product } from '../catalog.types'
import PartPhoto from './PartPhoto.vue'

const props = defineProps<{ products: Product[] }>()
const rows = computed(() => {
  const half = Math.ceil(props.products.length / 2)
  return [
    { direction: 1, items: props.products.slice(0, half) },
    { direction: -1, items: props.products.slice(half) },
  ] as const
})
</script>

<template>
  <div class="grid gap-4">
    <div v-for="row in rows" :key="row.direction" class="overflow-hidden py-1 motion-reduce:overflow-x-auto">
      <ul v-slide="row.direction" class="flex w-max gap-4 px-4">
        <li v-for="item in row.items" :key="item.sku">
          <RouterLink
            :to="{ name: ROUTE.PRODUCT, params: { sku: item.sku } }"
            class="group flex w-[20rem] items-center gap-4 rounded-2xl border bg-white p-3 transition-colors hover:border-navy/40 max-sm:w-[16rem]"
          >
            <span class="tile size-20 shrink-0 rounded-xl p-2.5"
              ><PartPhoto
                :photo="item.photo"
                class="size-full transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110"
            /></span>
            <span class="min-w-0"
              ><span class="line-clamp-2 font-semibold leading-snug">{{ item.name }}</span
              ><span class="num text-muted-foreground">{{ formatPrice(item.price) }}</span></span
            >
          </RouterLink>
        </li>
      </ul>
    </div>
  </div>
</template>
