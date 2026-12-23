<script setup lang="ts">
import { Skeleton } from '@/shared/ui/skeleton'

const ROWS = 6
</script>

<template>
  <ul class="divide-y" role="status" aria-label="Cargando inventario">
    <li v-for="n in ROWS" :key="n" class="flex items-center gap-4 px-5 py-3.5 max-sm:px-4">
      <Skeleton class="size-14 shrink-0 rounded-lg" />
      <div class="flex-1"><Skeleton class="h-4 w-3/5" /><Skeleton class="mt-2.5 h-3 w-20" /></div>
      <Skeleton class="h-2 w-40 max-md:hidden" /><Skeleton class="h-8 w-28 !rounded-full max-md:hidden" /><Skeleton
        class="h-10 w-20 rounded-lg"
      />
    </li>
  </ul>
</template>
