<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePagination } from '@/shared/lib/pagination'
import PaginationBar from '@/shared/ui/PaginationBar.vue'
import MovementRows from './components/MovementRows.vue'
import { movementType } from './inventory.service'
import { MOVEMENT, MOVEMENT_LABEL, type MovementType } from './inventory.types'
import { useInventory } from './useInventory'

const { movements } = useInventory()
const filter = ref<MovementType | null>(null)
const matches = (id: MovementType | null) => movements.value.filter((item) => !id || movementType(item) === id)
const shown = computed(() => matches(filter.value))
const { page, pageItems } = usePagination(shown, filter)
const FILTERS = [
  { id: null, label: 'Todos' },
  ...Object.values(MOVEMENT).map((id) => ({ id, label: `${MOVEMENT_LABEL[id]}s` })),
]
</script>

<template>
  <div>
    <h1 class="text-3xl">Historial</h1>
    <p class="mt-1.5 text-muted-foreground">Cada entrada, salida, ajuste y compra queda registrado aquí.</p>
    <div class="mt-6 grid grid-cols-4 gap-2 max-sm:grid-cols-2 sm:w-fit">
      <button
        v-for="item in FILTERS"
        :key="item.label"
        class="flex h-11 items-center justify-center gap-2.5 rounded-xl px-4 font-medium transition-colors"
        :class="filter === item.id ? 'bg-navy text-white' : 'bg-white hover:bg-secondary'"
        :aria-pressed="filter === item.id"
        @click="filter = item.id"
      >
        {{ item.label }}<span class="num text-sm opacity-70">{{ matches(item.id).length }}</span>
      </button>
    </div>
    <div
      class="rise mt-5 rounded-3xl bg-white px-6 py-2 shadow-[0_1px_2px_rgb(8_25_45/6%),0_18px_40px_-28px_rgb(8_25_45/45%)] max-sm:px-4"
    >
      <MovementRows :movements="pageItems" />
      <p v-if="!shown.length" class="py-6 text-muted-foreground">No hay movimientos de este tipo.</p>
    </div>
    <PaginationBar v-model:page="page" :total="shown.length" class="mt-6" />
  </div>
</template>
