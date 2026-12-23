<script setup lang="ts">
import { Skeleton } from '@/shared/ui/skeleton'
</script>

<template>
  <div role="status">
    <span class="sr-only">Cargando repuesto</span>
    <Skeleton class="h-4 w-48" />
    <div class="mt-5 grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
      <div>
        <Skeleton class="aspect-[1.2] max-lg:aspect-[2] rounded-2xl" /><Skeleton class="mt-4 h-20 rounded-xl" />
      </div>
      <div>
        <Skeleton class="h-4 w-28" /><Skeleton class="mt-4 h-10 w-5/6" /><Skeleton class="mt-3 h-10 w-1/2" /><Skeleton
          class="mt-6 h-8 w-40"
        /><Skeleton class="mt-6 h-32 rounded-xl" />
        <div class="mt-4 flex gap-3">
          <Skeleton class="h-13 w-32 rounded-lg" /><Skeleton class="h-13 flex-1 rounded-lg" />
        </div>
        <Skeleton class="mt-3 h-12 rounded-lg" />
      </div>
    </div>
  </div>
</template>
