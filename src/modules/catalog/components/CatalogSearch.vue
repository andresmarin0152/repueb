<script setup lang="ts">
import { onClickOutside } from '@vueuse/core'
import { computed, ref, useTemplateRef, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ROUTE } from '@/shared/config/routes'
import { formatPrice } from '@/shared/lib/format'
import AppIcon from '@/shared/ui/AppIcon.vue'
import { matchesQuery } from '../catalog.service'
import { useCatalog } from '../useCatalog'
import PartPhoto from './PartPhoto.vue'

const MAX_SUGGESTIONS = 5
const { products, filters, applyFilters } = useCatalog()
const router = useRouter()
const query = ref('')
const open = ref(false)
const root = useTemplateRef('root')
const matches = computed(() =>
  query.value.trim() ? products.value.filter((item) => matchesQuery(item, query.value.trim())) : [],
)
const submit = () => {
  applyFilters({ query: query.value.trim() })
  open.value = false
  router.push({ name: ROUTE.CATALOG })
}
const choose = () => {
  open.value = false
  query.value = filters.query
}
watch(
  () => filters.query,
  (text) => {
    query.value = text
  },
  { immediate: true },
)
onClickOutside(root, () => {
  open.value = false
})
</script>

<template>
  <form ref="root" role="search" class="relative" @submit.prevent="submit" @keydown.esc="open = false">
    <AppIcon
      name="magnifying-glass"
      class="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
    />
    <input
      v-model="query"
      type="search"
      aria-label="Buscar repuestos"
      placeholder="Nombre, referencia o equipo"
      class="h-12 w-full rounded-lg border border-transparent bg-secondary pl-11 pr-4 placeholder:text-muted-foreground focus:border-navy focus:bg-white focus:outline-none"
      @focus="open = true"
      @input="open = true"
    />
    <div
      v-if="open && query.trim()"
      class="absolute inset-x-0 top-14 z-50 overflow-hidden rounded-xl border bg-white p-2 shadow-2xl"
    >
      <RouterLink
        v-for="item in matches.slice(0, MAX_SUGGESTIONS)"
        :key="item.sku"
        :to="{ name: ROUTE.PRODUCT, params: { sku: item.sku } }"
        class="flex items-center gap-3 rounded-lg p-2 hover:bg-accent"
        @click="choose"
      >
        <span class="tile size-12 shrink-0 rounded-lg p-1.5"><PartPhoto :photo="item.photo" class="size-full" /></span>
        <span class="min-w-0 flex-1"
          ><span class="block truncate font-medium">{{ item.name }}</span
          ><span class="text-sm text-muted-foreground">{{ item.sku }}</span></span
        >
        <span class="num text-sm font-semibold">{{ formatPrice(item.price) }}</span>
      </RouterLink>
      <button
        v-if="matches.length"
        class="mt-1 w-full rounded-lg p-2.5 text-left font-medium text-primary hover:bg-accent"
      >
        Ver {{ matches.length === 1 ? 'el resultado' : `los ${matches.length} resultados` }}
      </button>
      <p v-else class="p-3 text-muted-foreground">No hay repuestos con “{{ query }}”.</p>
    </div>
  </form>
</template>
