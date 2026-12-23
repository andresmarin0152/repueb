<script setup lang="ts">
import { ROUTE } from '@/shared/config/routes'
import { formatPrice, formatUnits } from '@/shared/lib/format'
import { vTilt } from '@/shared/lib/tilt'
import AppIcon from '@/shared/ui/AppIcon.vue'
import { EQUIPMENT_LABEL, type Product } from '../catalog.types'
import PartPhoto from './PartPhoto.vue'
import StockBadge from './StockBadge.vue'

defineProps<{ product: Product; row?: boolean }>()
</script>

<template>
  <RouterLink
    v-tilt="row ? 0 : 5"
    :to="{ name: ROUTE.PRODUCT, params: { sku: product.sku } }"
    class="group flex overflow-hidden rounded-xl border bg-card transition duration-300 hover:border-navy/30 hover:shadow-[0_18px_36px_-22px_rgb(8_25_45/55%)]"
    :class="row ? 'flex-row' : 'flex-col'"
  >
    <div
      class="tile relative grid shrink-0 place-items-center overflow-hidden"
      :class="row ? 'w-32 p-4 sm:w-52' : 'aspect-[1.18] max-sm:aspect-[0.98]'"
    >
      <PartPhoto
        :photo="product.photo"
        :name="product.name"
        class="absolute inset-0 m-auto h-[70%] w-[78%] transition-transform duration-500 group-hover:scale-[1.07]"
        :class="!row && 'max-sm:top-7'"
      />
      <StockBadge v-if="!row" :product="product" class="absolute left-3 top-3 max-sm:left-2 max-sm:top-2" />
    </div>
    <div class="flex min-w-0 flex-1 flex-col p-4 sm:p-5" :class="row && 'sm:flex-row sm:items-center sm:gap-6'">
      <div class="min-w-0 flex-1">
        <span class="num text-[0.84rem] text-muted-foreground">Ref. {{ product.sku }}</span>
        <h3 class="mt-1 text-[1.02rem] leading-snug tracking-[-0.01em] text-pretty">{{ product.name }}</h3>
        <p v-if="row" class="mt-1 line-clamp-2 text-[0.94rem] text-muted-foreground max-sm:hidden">
          {{ product.description }}
        </p>
        <p v-else class="mt-1.5 text-[0.88rem] sm:truncate text-muted-foreground">
          {{ EQUIPMENT_LABEL[product.equipment[0]]
          }}<template v-if="product.equipment.length > 1"> y {{ product.equipment.length - 1 }} más</template>
        </p>
        <StockBadge v-if="row" :product="product" class="mt-2.5" />
      </div>
      <div class="mt-4 flex items-end justify-between gap-3" :class="row && 'sm:mt-0'">
        <div>
          <strong class="num block text-xl font-bold tracking-tight">{{ formatPrice(product.price) }}</strong>
          <span class="num text-[0.88rem] text-muted-foreground">{{
            product.stock ? formatUnits(product.stock) : 'Sin existencias'
          }}</span>
        </div>
        <span
          class="grid size-10 shrink-0 place-items-center rounded-lg bg-secondary transition-colors group-hover:bg-primary group-hover:text-white max-sm:hidden"
          ><AppIcon name="arrow-right"
        /></span>
      </div>
    </div>
  </RouterLink>
</template>
