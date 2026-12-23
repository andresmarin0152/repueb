<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ROUTE } from '@/shared/config/routes'
import AppIcon from '@/shared/ui/AppIcon.vue'
import { ROLE, ROLE_LOOK } from '../role.types'
import { useRole } from '../useRole'

const { role, isAdmin } = useRole()
const router = useRouter()
const look = computed(() => ROLE_LOOK[role.value])
const toggle = () => {
  role.value = isAdmin.value ? ROLE.VISITOR : ROLE.ADMIN
  router.push({ name: isAdmin.value ? ROUTE.DASHBOARD : ROUTE.CATALOG })
}
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="isAdmin"
    aria-label="Perfil de administrador"
    :title="isAdmin ? 'Cambiar a visitante' : 'Cambiar a administrador'"
    class="group flex h-11 shrink-0 items-center gap-2.5 rounded-lg text-[0.95rem] font-medium !outline-none max-sm:gap-2 max-sm:text-sm"
    @click="toggle"
  >
    <span class="w-[4.4rem] text-right max-lg:w-auto">{{ look.label }}</span>
    <span
      class="relative h-8 w-14 rounded-full ring-current ring-offset-2 transition-colors duration-300 group-focus-visible:ring-2"
      :class="isAdmin ? 'bg-primary' : 'bg-[#64748b] group-hover:bg-navy-soft'"
    >
      <span
        class="absolute left-1 top-1 grid size-6 place-items-center rounded-full bg-white text-foreground shadow-sm transition-transform duration-300"
        :class="isAdmin && 'translate-x-6'"
        ><AppIcon :name="look.icon" class="size-3"
      /></span>
    </span>
  </button>
</template>
