<script setup lang="ts">
import {
  PaginationEllipsis,
  PaginationList,
  PaginationListItem,
  PaginationNext,
  PaginationPrev,
  PaginationRoot,
} from 'reka-ui'
import { computed } from 'vue'
import { PAGE_SIZE } from '@/shared/lib/pagination'
import { cn } from '@/shared/lib/utils'
import AppIcon from './AppIcon.vue'

const page = defineModel<number>('page', { required: true })
const { total } = defineProps<{ total: number }>()
const range = computed(() => `${(page.value - 1) * PAGE_SIZE + 1} a ${Math.min(page.value * PAGE_SIZE, total)}`)
const goTo = (next: number) => {
  page.value = next
  window.scrollTo({ top: 0 })
}
const BUTTON =
  'num grid size-11 place-items-center rounded-lg border bg-white font-medium transition-colors hover:bg-secondary disabled:pointer-events-none disabled:opacity-40'
</script>

<template>
  <PaginationRoot
    v-if="total > PAGE_SIZE"
    :page="page"
    :total="total"
    :items-per-page="PAGE_SIZE"
    :sibling-count="0"
    show-edges
    aria-label="Páginas"
    class="flex flex-wrap items-center justify-between gap-4"
    @update:page="goTo"
  >
    <p class="num text-muted-foreground" aria-live="polite">Mostrando {{ range }} de {{ total }}</p>
    <PaginationList v-slot="{ items }" class="flex flex-wrap items-center gap-2">
      <PaginationPrev :class="BUTTON" aria-label="Página anterior"
        ><AppIcon name="chevron-right" class="rotate-180"
      /></PaginationPrev>
      <template v-for="(item, index) in items" :key="index">
        <PaginationListItem
          v-if="item.type === 'page'"
          :value="item.value"
          :class="cn(BUTTON, item.value === page && 'border-navy bg-navy text-white hover:bg-navy')"
          :aria-label="`Página ${item.value}`"
          :aria-current="item.value === page ? 'page' : undefined"
          >{{ item.value }}</PaginationListItem
        >
        <PaginationEllipsis v-else class="px-1 text-muted-foreground">…</PaginationEllipsis>
      </template>
      <PaginationNext :class="BUTTON" aria-label="Página siguiente"><AppIcon name="chevron-right" /></PaginationNext>
    </PaginationList>
  </PaginationRoot>
</template>
