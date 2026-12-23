<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  CATEGORIES,
  matchesQuery,
  PartPhoto,
  STATUS_LABEL,
  StockBadge,
  StockMeter,
  stockStatus,
  useCatalog,
  type CategoryId,
  type Product,
  type StockStatus,
} from '@/modules/catalog'
import { ROUTE } from '@/shared/config/routes'
import { formatPrice } from '@/shared/lib/format'
import { usePagination } from '@/shared/lib/pagination'
import AppIcon from '@/shared/ui/AppIcon.vue'
import PaginationBar from '@/shared/ui/PaginationBar.vue'
import { Button } from '@/shared/ui/button'
import { MultiSelect } from '@/shared/ui/multi-select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import InventorySkeleton from './components/InventorySkeleton.vue'
import MovementDialog from './components/MovementDialog.vue'
import { byUrgency } from './dashboard.service'

const { products, loading } = useCatalog()
const route = useRoute()
const query = ref('')
const categories = ref<CategoryId[]>([])
const statuses = ref<StockStatus[]>([])
const dialog = ref(false)
const current = ref<Product>()
const categoryOptions = CATEGORIES.map(({ id, name }) => ({ value: id, label: name }))
const statusOptions = (Object.keys(STATUS_LABEL) as StockStatus[]).map((id) => ({ value: id, label: STATUS_LABEL[id] }))
const categoryName = (id: CategoryId) => CATEGORIES.find((item) => item.id === id)?.name
const rows = computed(() =>
  byUrgency(
    products.value.filter(
      (item) =>
        matchesQuery(item, query.value) &&
        (!categories.value.length || categories.value.includes(item.category)) &&
        (!statuses.value.length || statuses.value.includes(stockStatus(item))),
    ),
  ),
)
const { page, pageItems } = usePagination(rows, [query, categories, statuses])
const start = (product: Product) => {
  current.value = product
  dialog.value = true
}
watch(
  () => route.query.estado,
  (id) => {
    const match = statusOptions.find((item) => item.value === id)
    if (match) statuses.value = [match.value]
  },
  { immediate: true },
)
</script>

<template>
  <div>
    <h1 class="text-3xl">Inventario</h1>
    <p class="mt-1.5 text-muted-foreground">Registre entradas, salidas y ajustes. Primero aparece lo más urgente.</p>
    <div
      class="rise mt-6 overflow-hidden rounded-3xl bg-white shadow-[0_1px_2px_rgb(8_25_45/6%),0_18px_40px_-28px_rgb(8_25_45/45%)]"
    >
      <div class="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr] max-sm:p-4">
        <label class="relative sm:max-xl:col-span-2"
          ><span class="sr-only">Buscar en el inventario</span
          ><AppIcon
            name="magnifying-glass"
            class="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" /><input
            v-model="query"
            type="search"
            placeholder="Nombre o referencia"
            class="h-12 w-full rounded-lg border border-input bg-white pl-11 pr-4"
        /></label>
        <MultiSelect
          v-model="categories"
          label="Categoría"
          placeholder="Todas las categorías"
          icon="grip"
          :options="categoryOptions"
        /><MultiSelect
          v-model="statuses"
          label="Existencias"
          placeholder="Todas las existencias"
          icon="boxes"
          :options="statusOptions"
        />
      </div>
      <InventorySkeleton v-if="loading" />
      <Table v-else class="max-md:hidden">
        <TableHeader
          ><TableRow class="bg-background/70"
            ><TableHead class="h-12 pl-6">Repuesto</TableHead><TableHead class="max-xl:hidden">Precio</TableHead
            ><TableHead class="w-44">Existencias</TableHead><TableHead>Estado</TableHead
            ><TableHead><span class="sr-only">Acción</span></TableHead></TableRow
          ></TableHeader
        >
        <TableBody
          ><TableRow v-for="item in pageItems" :key="item.sku">
            <TableCell class="py-3 pl-6"
              ><RouterLink
                :to="{ name: ROUTE.PRODUCT, params: { sku: item.sku } }"
                class="group flex items-center gap-4"
                ><span class="tile size-14 shrink-0 rounded-xl p-1.5"
                  ><PartPhoto :photo="item.photo" class="size-full" /></span
                ><span
                  ><span class="block whitespace-normal text-base font-semibold group-hover:underline">{{
                    item.name
                  }}</span
                  ><span class="num text-muted-foreground"
                    >{{ item.sku }}, {{ categoryName(item.category) }}</span
                  ></span
                ></RouterLink
              ></TableCell
            >
            <TableCell class="num text-base max-xl:hidden">{{ formatPrice(item.price) }}</TableCell>
            <TableCell
              ><span class="num mb-2 flex justify-between text-base"
                ><strong :key="item.stock" class="pop">{{ item.stock }}</strong
                ><span class="text-sm text-muted-foreground">mín. {{ item.minStock }}</span></span
              ><StockMeter :product="item"
            /></TableCell>
            <TableCell><StockBadge :product="item" /></TableCell
            ><TableCell class="pr-6 text-right"
              ><Button variant="outline" class="h-10 rounded-lg" @click="start(item)">Registrar</Button></TableCell
            >
          </TableRow></TableBody
        >
      </Table>
      <ul v-if="!loading" class="divide-y md:hidden">
        <li v-for="item in pageItems" :key="item.sku" class="p-4">
          <div class="flex items-center gap-3.5">
            <span class="tile size-16 shrink-0 rounded-xl p-2"><PartPhoto :photo="item.photo" class="size-full" /></span
            ><span class="min-w-0 flex-1"
              ><span class="block font-semibold leading-snug">{{ item.name }}</span
              ><span class="num text-sm text-muted-foreground">{{ item.sku }}</span></span
            ><strong :key="item.stock" class="num pop text-2xl">{{ item.stock }}</strong>
          </div>
          <StockMeter :product="item" class="my-4" />
          <div class="flex items-center justify-between">
            <StockBadge :product="item" /><Button variant="outline" class="h-11" @click="start(item)">Registrar</Button>
          </div>
        </li>
      </ul>
      <p v-if="!loading && !rows.length" class="p-8 text-center text-muted-foreground">
        No hay repuestos con estos filtros.
      </p>
      <PaginationBar v-if="!loading" v-model:page="page" :total="rows.length" class="border-t p-5 max-sm:p-4" />
    </div>
    <MovementDialog v-model:open="dialog" :product="current" />
  </div>
</template>
