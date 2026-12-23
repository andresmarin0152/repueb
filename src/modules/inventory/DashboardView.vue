<script setup lang="ts">
import { useTransition } from '@vueuse/core'
import { computed, ref } from 'vue'
import { PartPhoto, STATUS_LABEL, STOCK_STATUS, StockMeter, useCatalog, type Product } from '@/modules/catalog'
import { ROUTE } from '@/shared/config/routes'
import { formatPrice, formatUnits } from '@/shared/lib/format'
import AppIcon from '@/shared/ui/AppIcon.vue'
import type { IconName } from '@/shared/ui/icons'
import { Skeleton } from '@/shared/ui/skeleton'
import FlowChart from './components/FlowChart.vue'
import MovementDialog from './components/MovementDialog.vue'
import MovementRows from './components/MovementRows.vue'
import StatusRing from './components/StatusRing.vue'
import { countStatus, dailyFlow, stockValue, toRestock, valueByCategory } from './dashboard.service'
import { MOVEMENT, REASON } from './inventory.types'
import { useInventory } from './useInventory'

const FLOW_DAYS = 14
const RESTOCK_LIMIT = 4
const RECENT_LIMIT = 4
const CARD =
  'rise rounded-3xl bg-white p-6 shadow-[0_1px_2px_rgb(8_25_45/6%),0_18px_40px_-28px_rgb(8_25_45/45%)] max-sm:p-5'
const { products, loading } = useCatalog()
const { movements } = useInventory()
const dialog = ref(false)
const current = ref<Product>()
const value = useTransition(
  computed(() => stockValue(products.value)),
  { duration: 700 },
)
const units = computed(() => products.value.reduce((sum, item) => sum + item.stock, 0))
const status = computed(() => countStatus(products.value))
const countOf = (id: string) => status.value.find((item) => item.status === id)?.count ?? 0
const purchases = computed(() => movements.value.filter((item) => item.reason === REASON.PURCHASE).length)
const kpis = computed<{ label: string; value: number; icon: IconName; tint: string; to: object }[]>(() => [
  {
    label: STATUS_LABEL[STOCK_STATUS.LOW],
    value: countOf(STOCK_STATUS.LOW),
    icon: 'triangle-exclamation',
    tint: 'bg-low-soft text-low',
    to: { name: ROUTE.INVENTORY, query: { estado: STOCK_STATUS.LOW } },
  },
  {
    label: 'Agotados',
    value: countOf(STOCK_STATUS.OUT),
    icon: 'xmark',
    tint: 'bg-out-soft text-out',
    to: { name: ROUTE.INVENTORY, query: { estado: STOCK_STATUS.OUT } },
  },
  { label: 'Compras', value: purchases.value, icon: 'cart', tint: 'bg-ok-soft text-ok', to: { name: ROUTE.HISTORY } },
])
const flow = computed(() => dailyFlow(movements.value, FLOW_DAYS))
const categories = computed(() => valueByCategory(products.value))
const restock = computed(() => toRestock(products.value))
const refill = (product: Product) => {
  current.value = product
  dialog.value = true
}
</script>

<template>
  <div>
    <h1 class="text-3xl">Resumen</h1>
    <p class="mt-1.5 text-muted-foreground">Así está su inventario hoy.</p>
    <div class="mt-6 grid grid-cols-3 gap-3 max-[350px]:gap-2 sm:gap-5 xl:grid-cols-5">
      <div
        class="rise relative isolate col-span-3 overflow-hidden rounded-3xl bg-linear-to-br from-[#17416b] via-[#0e2a48] to-navy p-6 text-white shadow-[0_24px_44px_-26px_#08192d] xl:col-span-2"
      >
        <span
          class="absolute -right-14 -top-20 -z-10 size-56 rounded-full bg-primary/45 blur-3xl"
          aria-hidden="true"
        /><AppIcon name="boxes" class="absolute -bottom-5 right-5 -z-10 size-28 text-white/7" />
        <span class="text-[#c9d6e3]">Valor en existencias</span
        ><Skeleton v-if="loading" class="mt-3 h-11 w-52 opacity-30" /><strong
          v-else
          class="mt-2 block text-[clamp(1.9rem,8vw,2.9rem)] font-bold leading-tight tracking-tight"
          >{{ formatPrice(Math.round(value)) }}</strong
        >
        <span v-if="!loading" class="mt-2 block text-[0.95rem] text-[#c9d6e3]"
          >{{ formatUnits(units) }} en {{ products.length }} referencias</span
        >
      </div>
      <RouterLink
        v-for="(item, i) in kpis"
        :key="item.label"
        :to="item.to"
        :class="CARD"
        class="group !p-5 transition-shadow hover:shadow-[0_22px_44px_-24px_rgb(8_25_45/60%)] max-sm:!rounded-2xl max-sm:!p-3 max-[350px]:!px-2.5"
        :style="{ '--i': i + 1 }"
      >
        <span class="grid size-11 place-items-center rounded-2xl max-sm:size-9 max-sm:rounded-xl" :class="item.tint"
          ><AppIcon :name="item.icon"
        /></span>
        <Skeleton v-if="loading" class="mt-4 h-9 w-12" /><strong
          v-else
          class="mt-3 block text-4xl font-bold tracking-tight max-sm:text-3xl"
          >{{ item.value }}</strong
        ><span class="mt-1 block text-[0.95rem] text-muted-foreground max-sm:text-sm max-[350px]:text-[0.8rem]">{{
          item.label
        }}</span>
      </RouterLink>
    </div>

    <div class="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <section :class="CARD" style="--i: 2"><FlowChart :days="flow" /></section>
      <section :class="CARD" style="--i: 3">
        <Skeleton v-if="loading" class="h-64" /><StatusRing v-else :items="status" />
      </section>
    </div>

    <div class="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2 xl:grid-cols-3">
      <section :class="CARD" style="--i: 4">
        <div class="flex items-center justify-between">
          <h2 class="text-xl">Por reponer</h2>
          <RouterLink :to="{ name: ROUTE.INVENTORY }" class="-my-2 py-2 font-medium text-primary hover:underline"
            >Ver todo</RouterLink
          >
        </div>
        <Skeleton v-if="loading" class="mt-5 h-60" />
        <ul v-else class="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4">
          <li v-for="item in restock.slice(0, RESTOCK_LIMIT)" :key="item.sku" class="flex items-center gap-3">
            <span class="tile size-13 shrink-0 rounded-xl p-1.5"
              ><PartPhoto :photo="item.photo" class="size-full" /></span
            ><span class="min-w-0 flex-1"
              ><span class="line-clamp-2 font-medium leading-snug">{{ item.name }}</span
              ><span class="num mb-1.5 block text-sm text-muted-foreground"
                >{{ item.stock }} de mínimo {{ item.minStock }}</span
              ><StockMeter :product="item" /></span
            ><button
              class="grid size-11 shrink-0 place-items-center rounded-xl bg-secondary transition-colors hover:bg-primary hover:text-white"
              :aria-label="`Registrar entrada de ${item.name}`"
              title="Registrar entrada"
              @click="refill(item)"
            >
              <AppIcon name="plus" />
            </button>
          </li>
        </ul>
        <p v-if="!loading && !restock.length" class="mt-5 text-muted-foreground">Todo está por encima del mínimo.</p>
      </section>
      <section :class="CARD" style="--i: 5">
        <h2 class="text-xl">Valor por categoría</h2>
        <Skeleton v-if="loading" class="mt-5 h-60" />
        <ul v-else class="mt-5 grid gap-4.5">
          <li v-for="item in categories" :key="item.id">
            <span class="flex justify-between gap-3 text-[0.95rem]"
              ><span class="flex items-center gap-2.5"
                ><AppIcon :name="item.icon" class="size-4 text-muted-foreground" />{{ item.name }}</span
              ><strong class="num font-semibold">{{ formatPrice(item.value) }}</strong></span
            ><span class="mt-2 block h-2.5"
              ><span
                class="grow block h-full min-w-1 rounded-r bg-[#1f6fb5] transition-[width] duration-500"
                :style="{ width: `${(item.value / (categories[0]?.value || 1)) * 100}%` }"
            /></span>
          </li>
        </ul>
      </section>
      <section :class="CARD" class="lg:col-span-2 xl:col-span-1" style="--i: 6">
        <div class="flex items-center justify-between">
          <h2 class="text-xl">Actividad reciente</h2>
          <RouterLink :to="{ name: ROUTE.HISTORY }" class="-my-2 py-2 font-medium text-primary hover:underline"
            >Ver todo</RouterLink
          >
        </div>
        <MovementRows :movements="movements.slice(0, RECENT_LIMIT)" class="mt-2" />
      </section>
    </div>
    <MovementDialog v-model:open="dialog" :product="current" :start="MOVEMENT.IN" />
  </div>
</template>
