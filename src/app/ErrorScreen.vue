<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from '@/shared/ui/AppIcon.vue'
import { Button } from '@/shared/ui/button'

const { path } = defineProps<{ path: string }>()
const SEVERAL_SLASHES = /^[/\\]+/
const sameSitePath = computed(() => path.replace(SEVERAL_SLASHES, '/'))
</script>

<template>
  <div class="wrap grid min-h-dvh content-center justify-items-center gap-4 py-24 text-center" role="alert">
    <AppIcon name="triangle-exclamation" class="size-9 text-low" />
    <h1 class="text-3xl">No pudimos abrir esta página</h1>
    <p class="text-muted-foreground">Revise su conexión y vuelva a cargarla.</p>
    <Button as-child class="h-11"><a :href="sameSitePath">Volver a cargar</a></Button>
  </div>
</template>
