<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { ASSISTANT, AssistantAvatar, useAssistant } from '@/modules/assistant'
import { useRole } from '@/modules/role'
import AppIcon from '@/shared/ui/AppIcon.vue'
import { ADMIN_LINKS, STORE_LINKS, type NavLink } from './navigation'

const { open } = useAssistant()
const { isAdmin } = useRole()
const route = useRoute()
const links = computed<NavLink[]>(() =>
  route.meta.admin ? ADMIN_LINKS : [...STORE_LINKS, ...(isAdmin.value ? ADMIN_LINKS.slice(0, 1) : [])],
)
const ITEM = 'grid justify-items-center gap-1 rounded-lg py-1.5 text-[0.8rem] font-medium text-muted-foreground'
</script>

<template>
  <nav
    class="fixed inset-x-0 bottom-0 z-30 grid auto-cols-fr grid-flow-col border-t bg-white px-2 pb-[max(.4rem,env(safe-area-inset-bottom))] pt-1.5 lg:hidden"
    aria-label="Navegación móvil"
  >
    <RouterLink
      v-for="link in links"
      :key="link.name"
      :to="{ name: link.name }"
      :class="ITEM"
      exact-active-class="!text-primary"
      ><AppIcon :name="link.icon" class="size-5" />{{ link.label }}</RouterLink
    >
    <button :class="ITEM" :aria-label="`Ayuda: ${ASSISTANT.FULL_NAME}`" @click="open = true">
      <AssistantAvatar class="-my-1 size-7" />Ayuda
    </button>
  </nav>
</template>
