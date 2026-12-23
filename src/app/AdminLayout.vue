<script setup lang="ts">
import { computed } from 'vue'
import { ASK, ASSISTANT, AssistantAvatar, useAssistant } from '@/modules/assistant'
import { useCatalog } from '@/modules/catalog'
import { HISTORY_LIMIT, StockAlerts, useInventory } from '@/modules/inventory'
import { ROLE, RoleSwitch, useRole } from '@/modules/role'
import { ROUTE } from '@/shared/config/routes'
import BrandLogo from '@/shared/layout/BrandLogo.vue'
import AppIcon from '@/shared/ui/AppIcon.vue'
import { Button } from '@/shared/ui/button'
import { ADMIN_LINKS } from './navigation'

const { ask } = useAssistant()
const { role } = useRole()
const catalog = useCatalog()
const inventory = useInventory()
const { isPartial } = inventory
inventory.loadHistory()
const failed = computed(() => catalog.failed.value || inventory.failed.value)
const retry = () => {
  catalog.retry()
  inventory.retry()
}
const ITEM =
  'flex h-11 items-center gap-3 rounded-xl px-3.5 font-medium text-[#b9c7d6] transition-colors hover:bg-white/8 hover:text-white'
</script>

<template>
  <div class="min-h-dvh bg-navy text-white lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
    <aside class="sticky top-0 flex h-dvh flex-col overflow-y-auto p-4 pr-3 max-lg:hidden">
      <RouterLink :to="{ name: ROUTE.HOME }" aria-label="Repueb, inicio" class="px-2 py-3"><BrandLogo /></RouterLink>
      <nav class="mt-6 grid gap-1.5" aria-label="Panel de administración">
        <RouterLink
          v-for="link in ADMIN_LINKS"
          :key="link.name"
          :to="{ name: link.name }"
          :class="ITEM"
          exact-active-class="!bg-linear-to-r from-[#d9540f] to-[#b83f06] !text-white shadow-[0_10px_24px_-10px_#c7470a]"
          ><AppIcon :name="link.icon" class="size-4.5" />{{ link.label }}</RouterLink
        >
      </nav>
      <RouterLink :to="{ name: ROUTE.CATALOG }" :class="ITEM" class="mt-5" @click="role = ROLE.VISITOR"
        ><AppIcon name="store" class="size-4.5" />Ver la tienda</RouterLink
      >
      <div class="mt-auto rounded-2xl bg-linear-to-br from-[#17395c] to-[#0e2742] p-4">
        <AssistantAvatar class="size-12 ring-2 ring-white/20 rounded-full" />
        <p class="mt-3 text-[0.95rem] leading-snug text-[#d5dfea]">{{ ASSISTANT.NAME }} le dice qué reponer primero.</p>
        <button
          class="mt-3 h-10 w-full rounded-lg bg-white text-[0.95rem] font-semibold text-foreground transition-colors hover:bg-[#ffe3d3]"
          @click="ask(ASK.LOW)"
        >
          Preguntarle
        </button>
      </div>
    </aside>
    <div class="min-w-0 lg:p-3 lg:pl-0">
      <header class="flex items-center justify-between gap-3 px-5 py-2.5 lg:justify-end lg:px-3 lg:pb-3 lg:pt-1">
        <RouterLink
          :to="{ name: ROUTE.HOME }"
          aria-label="Repueb, inicio"
          class="overflow-hidden max-[360px]:w-9 lg:hidden"
          ><BrandLogo
        /></RouterLink>
        <div class="flex items-center gap-4">
          <StockAlerts v-if="!failed && !catalog.loading.value" /><RoleSwitch />
        </div>
      </header>
      <main
        class="min-h-[calc(100dvh-5.25rem)] rounded-t-3xl bg-background p-5 text-foreground max-lg:pb-28 lg:rounded-3xl lg:p-7"
      >
        <div v-if="failed" class="grid justify-items-center gap-4 py-24 text-center" role="alert">
          <h1 class="text-2xl">No pudimos cargar el inventario</h1>
          <p class="text-muted-foreground">Revise su conexión e intente de nuevo.</p>
          <Button class="h-11" @click="retry">Reintentar</Button>
        </div>
        <p v-if="!failed && isPartial" class="mb-5 rounded-xl bg-low-soft px-4 py-3 text-low" role="status">
          Se muestran hasta {{ HISTORY_LIMIT.toLocaleString('es-CO') }} movimientos, los más recientes. Los totales
          pueden no incluir los anteriores.
        </p>
        <RouterView v-if="!failed" v-slot="{ Component, route }"
          ><Transition name="page" mode="out-in"
            ><div :key="route.path" class="mx-auto max-w-[90rem]"><component :is="Component" /></div></Transition
        ></RouterView>
      </main>
    </div>
  </div>
</template>
