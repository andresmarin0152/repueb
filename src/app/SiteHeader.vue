<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ASSISTANT, AssistantAvatar, useAssistant } from '@/modules/assistant'
import { CATEGORIES, PartPhoto, useCatalog, type CategoryId } from '@/modules/catalog'
import CatalogSearch from '@/modules/catalog/components/CatalogSearch.vue'
import { RoleSwitch, useRole } from '@/modules/role'
import { ROUTE } from '@/shared/config/routes'
import BrandLogo from '@/shared/layout/BrandLogo.vue'
import AppIcon from '@/shared/ui/AppIcon.vue'
import { Button } from '@/shared/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover'

const { applyFilters, products } = useCatalog()
const { open: chatOpen } = useAssistant()
const { isAdmin } = useRole()
const links = computed(() => [
  { name: ROUTE.CATALOG, label: 'Catálogo' },
  ...(isAdmin.value ? [{ name: ROUTE.DASHBOARD, label: 'Panel' }] : []),
])
const router = useRouter()
const menu = ref(false)
const showAll = () => {
  applyFilters()
  menu.value = false
}
const go = (id: CategoryId) => {
  applyFilters({ categories: [id] })
  menu.value = false
  router.push({ name: ROUTE.CATALOG })
}
</script>

<template>
  <header class="sticky top-0 z-40 border-b bg-white">
    <div class="wrap flex items-center gap-x-6 gap-y-2.5 max-xl:gap-x-3 max-sm:gap-x-1.5 py-3 max-lg:flex-wrap">
      <RouterLink :to="{ name: ROUTE.HOME }" aria-label="Repueb, inicio"><BrandLogo /></RouterLink>
      <Popover v-model:open="menu">
        <PopoverTrigger as-child
          ><Button variant="ghost" class="h-12 text-base max-lg:hidden"
            ><AppIcon name="grip" />Categorías<AppIcon
              name="chevron-down"
              class="size-3 transition-transform"
              :class="menu && 'rotate-180'" /></Button
        ></PopoverTrigger>
        <PopoverContent align="start" :side-offset="12" class="grid w-[640px] grid-cols-2 gap-1 p-3">
          <button
            v-for="item in CATEGORIES"
            :key="item.id"
            class="flex items-center gap-4 rounded-lg p-2.5 text-left hover:bg-accent"
            @click="go(item.id)"
          >
            <span class="tile size-16 shrink-0 rounded-lg p-2"
              ><PartPhoto :photo="item.photo" class="size-full"
            /></span>
            <span
              ><span class="block font-semibold">{{ item.name }}</span
              ><span class="text-sm text-muted-foreground">{{ item.hint }}</span></span
            >
          </button>
          <RouterLink
            :to="{ name: ROUTE.CATALOG }"
            class="flex items-center justify-between rounded-lg bg-navy px-5 font-semibold text-white"
            @click="showAll"
            >Ver los {{ products.length }} repuestos<AppIcon name="arrow-right"
          /></RouterLink>
        </PopoverContent>
      </Popover>
      <CatalogSearch class="flex-1 max-lg:order-last max-lg:basis-full" />
      <nav class="flex gap-1 max-lg:hidden" aria-label="Principal">
        <RouterLink
          v-for="link in links"
          :key="link.name"
          :to="{ name: link.name }"
          class="relative px-3 py-3 font-medium after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:origin-left after:scale-x-0 after:bg-primary after:transition-transform hover:after:scale-x-100"
          active-class="after:scale-x-100"
          >{{ link.label }}</RouterLink
        >
      </nav>
      <RoleSwitch class="max-lg:ml-auto" />
      <Button
        variant="outline"
        class="group h-11 gap-2.5 rounded-full border-border bg-white has-[>svg]:pr-4 has-[>svg]:pl-1 text-[0.95rem] font-semibold hover:border-primary hover:bg-white hover:text-primary max-lg:hidden"
        @click="chatOpen = true"
      >
        <AssistantAvatar class="size-9 transition-transform group-hover:scale-105" />
        <span class="max-xl:hidden">{{ ASSISTANT.INVITATION }}</span>
        <span class="xl:hidden">{{ ASSISTANT.NAME }}</span>
      </Button>
    </div>
  </header>
</template>
