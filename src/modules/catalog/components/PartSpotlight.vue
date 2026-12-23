<script setup lang="ts">
import { useIntervalFn } from '@vueuse/core'
import { computed, ref } from 'vue'
import { ROUTE } from '@/shared/config/routes'
import { formatPrice } from '@/shared/lib/format'
import AppIcon from '@/shared/ui/AppIcon.vue'
import type { Product } from '../catalog.types'
import PartPhoto from './PartPhoto.vue'
import StockBadge from './StockBadge.vue'

const ROTATION_MS = 4500
const props = defineProps<{ products: Product[] }>()
const index = ref(0)
const current = computed(() => props.products[index.value])
const { pause, resume } = useIntervalFn(() => {
  index.value = (index.value + 1) % props.products.length
}, ROTATION_MS)
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const auto = ref(!still)
if (still) pause()
const play = () => {
  if (auto.value) resume()
}
const choose = (position: number) => {
  index.value = position
  auto.value = false
  pause()
}
</script>

<template>
  <div v-if="current" class="relative" @pointerenter="pause" @pointerleave="play" @focusin="pause" @focusout="play">
    <div class="float relative h-72 xl:h-80">
      <Transition
        enter-active-class="transition duration-500 ease-out"
        enter-from-class="translate-x-16 rotate-12 opacity-0"
        leave-active-class="absolute transition duration-200"
        leave-to-class="-translate-x-10 -rotate-6 opacity-0"
        mode="out-in"
      >
        <PartPhoto
          :key="current.sku"
          :photo="current.photo"
          :name="current.name"
          class="absolute inset-0 m-auto size-full drop-shadow-[0_30px_30px_rgb(0_0_0/55%)]"
        />
      </Transition>
    </div>
    <div class="mt-5 flex items-stretch gap-3">
      <RouterLink
        :to="{ name: ROUTE.PRODUCT, params: { sku: current.sku } }"
        class="group flex flex-1 items-center justify-between gap-4 rounded-xl bg-white p-4 text-foreground"
      >
        <span class="min-w-0"
          ><span class="block truncate font-semibold">{{ current.name }}</span
          ><span class="mt-1.5 flex items-center gap-3"
            ><strong class="num text-lg">{{ formatPrice(current.price) }}</strong
            ><StockBadge :product="current" /></span
        ></span>
        <AppIcon name="arrow-right" class="text-primary transition-transform group-hover:translate-x-1" />
      </RouterLink>
      <button
        v-for="(item, i) in products"
        :key="item.sku"
        type="button"
        class="tile w-20 rounded-xl p-2 outline-2 outline-offset-2 transition"
        :class="i === index ? 'outline-glow' : 'opacity-60 outline-transparent hover:opacity-100'"
        :aria-label="`Mostrar ${item.name}`"
        :aria-pressed="i === index"
        @click="choose(i)"
      >
        <PartPhoto :photo="item.photo" class="size-full" />
      </button>
    </div>
  </div>
</template>
