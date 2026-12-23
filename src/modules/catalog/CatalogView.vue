<script setup lang="ts">
import { computed, ref } from 'vue'
import { formatPrice } from '@/shared/lib/format'
import AppIcon from '@/shared/ui/AppIcon.vue'
import PaginationBar from '@/shared/ui/PaginationBar.vue'
import { Button } from '@/shared/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/shared/ui/sheet'
import { ToggleGroup, ToggleGroupItem } from '@/shared/ui/toggle-group'
import { CATEGORIES, EQUIPMENT_LABEL, PRICE_LIMIT, SORT_LABEL, STATUS_LABEL } from './catalog.types'
import CatalogError from './components/CatalogError.vue'
import ProductCard from './components/ProductCard.vue'
import ProductCardSkeleton from './components/ProductCardSkeleton.vue'
import ProductFilters from './components/ProductFilters.vue'
import { useCatalog } from './useCatalog'
import { useCatalogUrl } from './useCatalogUrl'

const LAYOUT = { GRID: 'grid', LIST: 'list' } as const
const SKELETONS = 6
const { products, results, page, pageItems, filters, loading, failed, activeCount, priceChanged, applyFilters } =
  useCatalog()
useCatalogUrl()
const layout = ref<string>(LAYOUT.GRID)
const sheet = ref(false)
const total = computed(() => `${results.value.length} ${results.value.length === 1 ? 'repuesto' : 'repuestos'}`)
const without = <T,>(list: T[], value: T) => list.filter((item) => item !== value)
const chips = computed(() => [
  ...(filters.query
    ? [
        {
          label: `“${filters.query}”`,
          remove: () => {
            filters.query = ''
          },
        },
      ]
    : []),
  ...filters.categories.map((id) => ({
    label: CATEGORIES.find((item) => item.id === id)?.name ?? id,
    remove: () => {
      filters.categories = without(filters.categories, id)
    },
  })),
  ...filters.equipment.map((id) => ({
    label: EQUIPMENT_LABEL[id],
    remove: () => {
      filters.equipment = without(filters.equipment, id)
    },
  })),
  ...filters.statuses.map((id) => ({
    label: STATUS_LABEL[id],
    remove: () => {
      filters.statuses = without(filters.statuses, id)
    },
  })),
  ...(priceChanged.value
    ? [
        {
          label: `${formatPrice(filters.price[0])} a ${formatPrice(filters.price[1])}`,
          remove: () => {
            filters.price = [PRICE_LIMIT.MIN, PRICE_LIMIT.MAX]
          },
        },
      ]
    : []),
])
</script>

<template>
  <div class="wrap grid gap-8 py-9 lg:grid-cols-[17.5rem_1fr]">
    <aside class="max-lg:hidden">
      <div class="sticky top-24 rounded-2xl border bg-white p-5">
        <ProductFilters v-model="filters" :products="products" />
      </div>
    </aside>
    <div class="min-w-0">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-3xl sm:text-4xl">Catálogo</h1>
          <p class="num mt-1.5 text-muted-foreground" aria-live="polite">
            {{ loading ? 'Cargando repuestos' : failed ? '' : total }}
          </p>
        </div>
        <div class="flex items-center gap-2.5 max-sm:w-full">
          <Sheet v-model:open="sheet">
            <SheetTrigger as-child
              ><Button variant="outline" class="h-11 flex-1 lg:hidden"
                ><AppIcon name="sliders" />Filtros<span
                  v-if="activeCount"
                  class="num rounded bg-primary px-1.5 text-white"
                  >{{ activeCount }}</span
                ></Button
              ></SheetTrigger
            >
            <SheetContent side="bottom" class="max-h-[88dvh] gap-0 rounded-t-2xl"
              ><SheetHeader
                ><SheetTitle class="text-xl">Filtros</SheetTitle
                ><SheetDescription class="sr-only">Filtre los repuestos del catálogo</SheetDescription></SheetHeader
              >
              <div class="overflow-y-auto px-4 pb-5"><ProductFilters v-model="filters" :products="products" /></div>
              <div class="border-t p-4">
                <Button class="h-12 w-full text-base" @click="sheet = false">Ver {{ total }}</Button>
              </div></SheetContent
            >
          </Sheet>
          <Select v-model="filters.sort"
            ><SelectTrigger class="!h-11 w-44 bg-white max-sm:flex-1" aria-label="Ordenar"
              ><SelectValue /></SelectTrigger
            ><SelectContent
              ><SelectItem v-for="(label, id) in SORT_LABEL" :key="id" :value="id" class="min-h-10">{{
                label
              }}</SelectItem></SelectContent
            ></Select
          >
          <ToggleGroup
            :model-value="layout"
            type="single"
            variant="outline"
            class="bg-white max-sm:hidden"
            @update:model-value="layout = String($event || layout)"
            ><ToggleGroupItem :value="LAYOUT.GRID" class="size-11" aria-label="Ver en cuadrícula"
              ><AppIcon name="grid" /></ToggleGroupItem
            ><ToggleGroupItem :value="LAYOUT.LIST" class="size-11" aria-label="Ver en lista"
              ><AppIcon name="list" /></ToggleGroupItem
          ></ToggleGroup>
        </div>
      </div>
      <div v-if="chips.length" class="mt-5 flex flex-wrap items-center gap-2">
        <button
          v-for="chip in chips"
          :key="chip.label"
          class="num inline-flex h-9 items-center gap-2 rounded-lg bg-navy px-3 text-[0.92rem] font-medium text-white hover:bg-navy-soft"
          :aria-label="`Quitar ${chip.label}`"
          @click="chip.remove"
        >
          {{ chip.label }}<AppIcon name="xmark" class="size-3" />
        </button>
        <Button variant="link" class="px-2 text-foreground" @click="applyFilters()">Quitar todos</Button>
      </div>
      <CatalogError v-if="failed" class="mt-7" />
      <div
        v-else-if="loading"
        class="mt-7 grid gap-5 max-sm:gap-3"
        :class="layout === LAYOUT.GRID ? 'grid-cols-2 xl:grid-cols-3' : 'grid-cols-1'"
      >
        <ProductCardSkeleton v-for="n in SKELETONS" :key="n" :row="layout === LAYOUT.LIST" />
      </div>
      <h2 v-if="!loading && !failed && results.length" class="sr-only">Resultados</h2>
      <TransitionGroup
        v-if="!loading && !failed && results.length"
        tag="div"
        name="cards"
        appear
        class="mt-7 grid gap-5 max-sm:gap-3"
        :class="layout === LAYOUT.GRID ? 'grid-cols-2 xl:grid-cols-3' : 'grid-cols-1'"
        ><ProductCard
          v-for="(item, i) in pageItems"
          :key="item.sku"
          :style="{ '--i': i }"
          :product="item"
          :row="layout === LAYOUT.LIST"
      /></TransitionGroup>
      <div
        v-else-if="!loading && !failed"
        class="mt-7 grid justify-items-center gap-3 rounded-2xl border bg-white px-6 py-16 text-center"
      >
        <AppIcon name="magnifying-glass" class="size-8 text-muted-foreground" />
        <h2 class="text-2xl">No hay repuestos con estos filtros</h2>
        <p class="text-muted-foreground">Quite alguno para ver más resultados.</p>
        <Button class="mt-2" @click="applyFilters()">Quitar filtros</Button>
      </div>
      <PaginationBar v-if="!loading && !failed" v-model:page="page" :total="results.length" class="mt-8" />
    </div>
  </div>
</template>
