<script setup lang="ts">
import { ROUTE } from '@/shared/config/routes'
import { Button } from '@/shared/ui/button'
</script>

<template>
  <div class="wrap grid justify-items-center gap-4 py-24 text-center">
    <h1 class="text-3xl">Esta página no existe</h1>
    <p class="text-muted-foreground">Revise la dirección o busque el repuesto en el catálogo.</p>
    <Button as-child class="h-11"><RouterLink :to="{ name: ROUTE.CATALOG }">Ir al catálogo</RouterLink></Button>
  </div>
</template>
