<script setup lang="ts">
import AppIcon from '@/shared/ui/AppIcon.vue'
import { Button } from '@/shared/ui/button'
import { useCatalog } from '../useCatalog'

const { retry } = useCatalog()
</script>

<template>
  <div class="grid justify-items-center gap-4 rounded-2xl border bg-white px-6 py-16 text-center" role="alert">
    <AppIcon name="triangle-exclamation" class="size-8 text-low" />
    <h2 class="text-2xl">No pudimos cargar los repuestos</h2>
    <p class="text-muted-foreground">Revise su conexión e intente de nuevo.</p>
    <Button class="h-11" @click="retry">Reintentar</Button>
  </div>
</template>
