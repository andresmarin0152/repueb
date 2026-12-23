<script setup lang="ts">
import { Skeleton } from '@/shared/ui/skeleton'

defineProps<{ row?: boolean }>()
</script>

<template>
  <div class="flex overflow-hidden rounded-xl border bg-card" :class="row ? 'flex-row' : 'flex-col'">
    <Skeleton
      class="shrink-0 !rounded-none"
      :class="row ? 'min-h-36 w-32 sm:w-52' : 'aspect-[1.18] max-sm:aspect-[0.98]'"
    />
    <div class="flex-1 p-4 sm:p-5">
      <Skeleton class="h-3.5 w-20" /><Skeleton class="mt-3 h-5 w-4/5" /><Skeleton class="mt-3 h-3.5 w-1/2" />
      <div class="mt-6 flex items-end justify-between">
        <div><Skeleton class="h-6 w-28" /><Skeleton class="mt-2 h-3.5 w-16" /></div>
        <Skeleton class="size-10 rounded-lg max-sm:hidden" />
      </div>
    </div>
  </div>
</template>
