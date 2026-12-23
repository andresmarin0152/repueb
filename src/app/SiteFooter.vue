<script setup lang="ts">
import { useIntersectionObserver } from '@vueuse/core'
import { computed, ref, useTemplateRef } from 'vue'
import { useRoute } from 'vue-router'
import { ASSISTANT, AssistantAvatar, useAssistant } from '@/modules/assistant'
import { CATEGORIES, DRYERS, EQUIPMENT_LABEL, useCatalog, WASHERS, type ProductFilters } from '@/modules/catalog'
import { ROUTE } from '@/shared/config/routes'
import BrandLogo from '@/shared/layout/BrandLogo.vue'
import { photoUrl } from '@/shared/lib/photos'
import { vReveal } from '@/shared/lib/reveal'
import { vParallax } from '@/shared/lib/scroll-motion'
import AppIcon from '@/shared/ui/AppIcon.vue'

const BRAND = 'Repueb'
const COLUMN_DELAY_MS = 90
const LINK = 'inline-block py-1.5 text-[#c3cfdc] transition duration-300 hover:translate-x-1.5 hover:text-white'
const EXPLORE = [
  { name: ROUTE.HOME, label: 'Inicio' },
  { name: ROUTE.DASHBOARD, label: 'Panel de administrador' },
  { name: ROUTE.CREDITS, label: 'Créditos de las fotos' },
]
const { applyFilters } = useCatalog()
const { open } = useAssistant()
const route = useRoute()
const columns = computed(() => [
  {
    title: 'Categorías',
    links: CATEGORIES.map(({ id, name }) => ({
      label: name,
      filters: { categories: [id] } as Partial<ProductFilters>,
    })),
  },
  {
    title: 'Equipos',
    links: [...WASHERS, ...DRYERS].map((id) => ({
      label: EQUIPMENT_LABEL[id],
      filters: { equipment: [id] } as Partial<ProductFilters>,
    })),
  },
])
const toTop = () =>
  scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
const choose = (filters: Partial<ProductFilters> = {}) => {
  applyFilters(filters)
  if (route.name === ROUTE.CATALOG) toTop()
}
const wordmark = useTemplateRef('wordmark')
const risen = ref(false)
useIntersectionObserver(wordmark, ([entry]) => {
  risen.value = Boolean(entry?.isIntersecting)
})
</script>

<template>
  <footer class="relative isolate overflow-hidden border-t-4 border-primary bg-[#050f1c] text-white">
    <img
      v-parallax="0.1"
      :src="photoUrl('tambor')"
      alt=""
      loading="lazy"
      class="absolute -top-[14%] left-0 -z-10 h-[128%] w-full object-cover opacity-[0.13]"
    />
    <div class="wrap grid grid-cols-2 gap-x-8 gap-y-10 pb-12 pt-16 sm:grid-cols-3 lg:grid-cols-[1.7fr_1fr_1fr_1fr]">
      <div v-reveal class="col-span-2 sm:col-span-3 lg:col-span-1">
        <BrandLogo />
        <p class="mt-5 max-w-[34ch] text-lg text-[#c3cfdc]">
          Catálogo, existencias y asistente para repuestos de lavandería industrial.
        </p>
        <button
          class="group mt-6 inline-flex h-12 items-center gap-3 rounded-lg bg-white px-5 font-semibold text-foreground transition hover:bg-primary hover:text-white"
          @click="open = true"
        >
          <AssistantAvatar class="-ml-2 size-9" />Hablar con {{ ASSISTANT.NAME
          }}<AppIcon name="arrow-right" class="transition-transform group-hover:translate-x-1" />
        </button>
      </div>
      <nav
        v-for="(column, i) in columns"
        :key="column.title"
        v-reveal="(i + 1) * COLUMN_DELAY_MS"
        :aria-label="column.title"
      >
        <h2 class="mb-3 text-lg">{{ column.title }}</h2>
        <ul>
          <li v-for="link in column.links" :key="link.label">
            <RouterLink :class="LINK" :to="{ name: ROUTE.CATALOG }" @click="choose(link.filters)">{{
              link.label
            }}</RouterLink>
          </li>
        </ul>
      </nav>
      <nav v-reveal="3 * COLUMN_DELAY_MS" aria-label="Explorar">
        <h2 class="mb-3 text-lg">Explorar</h2>
        <ul>
          <li>
            <RouterLink :class="LINK" :to="{ name: ROUTE.CATALOG }" @click="choose()">Todo el catálogo</RouterLink>
          </li>
          <li v-for="link in EXPLORE" :key="link.name">
            <RouterLink :class="LINK" :to="{ name: link.name }">{{ link.label }}</RouterLink>
          </li>
        </ul>
      </nav>
    </div>

    <div
      ref="wordmark"
      class="wrap flex overflow-hidden text-[clamp(5rem,23.5vw,20.5rem)] font-extrabold leading-[0.86] tracking-[-0.06em]"
      aria-hidden="true"
    >
      <span v-for="(letter, i) in BRAND" :key="i" class="letter" :class="risen && 'letter-in'" :style="{ '--i': i }">{{
        letter
      }}</span>
    </div>

    <div class="border-t border-white/15 bg-[#050f1c] max-lg:pb-20">
      <div class="wrap flex flex-wrap items-center gap-x-12 gap-y-3 py-5">
        <p class="text-[0.95rem]">
          <strong class="font-semibold">Prueba técnica para Lavanti</strong
          ><span class="block text-[#a9b9ca] sm:ml-3 sm:inline">Andrés Felipe Marín Monsalve</span>
        </p>
        <button
          class="group inline-flex h-11 items-center gap-3 font-medium text-[#c3cfdc] hover:text-white"
          @click="toTop"
        >
          Volver arriba<span
            class="grid size-9 place-items-center rounded-full bg-white/10 transition group-hover:-translate-y-1 group-hover:bg-primary"
            ><AppIcon name="arrow-up"
          /></span>
        </button>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.letter {
  display: inline-block;
  padding-bottom: 0.17em;
  color: #14304d;
  transform: translateY(105%);
  transition:
    transform 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) calc(var(--i) * 70ms),
    color 0.3s;
}
.letter-in {
  transform: none;
}
.letter:hover {
  color: #c7470a;
}
</style>
