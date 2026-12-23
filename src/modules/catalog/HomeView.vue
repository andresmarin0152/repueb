<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ASSISTANT, AssistantAvatar, SUGGESTIONS, useAssistant } from '@/modules/assistant'
import { ROUTE } from '@/shared/config/routes'
import { photoUrl } from '@/shared/lib/photos'
import { vParallax } from '@/shared/lib/scroll-motion'
import AppIcon from '@/shared/ui/AppIcon.vue'
import RevealText from '@/shared/ui/RevealText.vue'
import { Button } from '@/shared/ui/button'
import { vReveal } from '@/shared/lib/reveal'
import { MultiSelect } from '@/shared/ui/multi-select'
import { Skeleton } from '@/shared/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/shared/ui/tabs'
import { stockStatus } from './catalog.service'
import {
  CATEGORIES,
  CATEGORY,
  DRYERS,
  EQUIPMENT_LABEL,
  STOCK_STATUS,
  WASHERS,
  type CategoryId,
  type EquipmentId,
  type ProductFilters,
} from './catalog.types'
import CatalogError from './components/CatalogError.vue'
import PartPhoto from './components/PartPhoto.vue'
import PartSpotlight from './components/PartSpotlight.vue'
import PartStrip from './components/PartStrip.vue'
import ProductCard from './components/ProductCard.vue'
import ProductCardSkeleton from './components/ProductCardSkeleton.vue'
import ScrollStory from './components/ScrollStory.vue'
import { useCatalog } from './useCatalog'

const SPOTLIGHT = ['AGV-101', 'TRA-202', 'CON-301']
const CARDS = 3
const { products, loading, failed, applyFilters, findProduct } = useCatalog()
const { ask, open } = useAssistant()
const router = useRouter()
const categories = ref<CategoryId[]>([])
const equipment = ref<EquipmentId[]>([])
const tab = ref<CategoryId>(CATEGORY.WATER)
const equipmentOptions = (Object.keys(EQUIPMENT_LABEL) as EquipmentId[]).map((value) => ({
  value,
  label: EQUIPMENT_LABEL[value],
}))
const categoryOptions = CATEGORIES.map(({ id, name }) => ({ value: id, label: name }))
const spotlight = computed(() => SPOTLIGHT.flatMap((sku) => findProduct(sku) ?? []))
const shown = computed(() => products.value.filter((item) => item.category === tab.value).slice(0, CARDS))
const count = (id: CategoryId) => products.value.filter((item) => item.category === id).length
const attention = computed(() => products.value.filter((item) => stockStatus(item) === STOCK_STATUS.LOW).slice(0, 4))
const goCatalog = (next: Partial<ProductFilters>) => {
  applyFilters(next)
  router.push({ name: ROUTE.CATALOG })
}
</script>

<template>
  <section
    class="relative isolate overflow-hidden bg-navy text-white [clip-path:polygon(0_0,100%_0,100%_calc(100%-3rem),0_100%)]"
  >
    <img
      v-parallax.top="0.28"
      :src="photoUrl('tambor')"
      alt=""
      class="drum absolute -right-72 top-1/2 -z-10 -mt-[31rem] size-[62rem] max-w-none rounded-full object-cover opacity-65 lg:-right-44"
    />
    <div class="absolute inset-0 -z-10 bg-linear-to-r from-navy via-navy/92 to-navy/25 max-lg:to-navy/75" />
    <div class="wrap grid items-center gap-12 pb-24 pt-14 lg:grid-cols-[1.08fr_.92fr] lg:pb-28 lg:pt-16">
      <div v-parallax.top="0.08">
        <h1 class="rise text-[clamp(2.3rem,5vw,4rem)]">Repuestos para que su lavandería no pare</h1>
        <p style="--i: 1" class="rise mt-5 max-w-[46ch] text-lg text-[#ccd8e5]">
          Encuentre la pieza por equipo, vea cuánto cuesta y sepa cuántas hay antes de pedirla.
        </p>
        <form
          style="--i: 2"
          class="rise mt-8 grid gap-3 rounded-2xl bg-white p-3 text-foreground sm:grid-cols-[1fr_1fr_auto] lg:grid-cols-2 xl:grid-cols-[1fr_1fr_auto]"
          @submit.prevent="goCatalog({ categories, equipment })"
        >
          <MultiSelect
            v-model="equipment"
            label="Equipos"
            placeholder="¿Qué equipo tiene?"
            icon="layers"
            :options="equipmentOptions"
          />
          <MultiSelect
            v-model="categories"
            label="Categorías"
            placeholder="Categorías"
            icon="grip"
            :options="categoryOptions"
          />
          <Button type="submit" class="h-12 px-6 text-base lg:max-xl:col-span-2">Buscar</Button>
        </form>
        <button
          style="--i: 3"
          class="rise mt-5 inline-flex items-center gap-2.5 text-[#ccd8e5] hover:text-white"
          @click="open = true"
        >
          <AssistantAvatar class="size-9" />¿No sabe cuál es? Pregúntele a {{ ASSISTANT.NAME }}
        </button>
      </div>
      <div v-parallax.top="-0.1" class="max-lg:hidden">
        <PartSpotlight v-if="spotlight.length" :products="spotlight" class="rise" />
        <div v-else-if="loading" class="h-[26rem] opacity-15" role="status" aria-label="Cargando repuestos">
          <Skeleton class="mx-auto h-72 w-64 rounded-3xl" />
          <div class="mt-12 flex gap-3">
            <Skeleton class="h-22 flex-1 rounded-xl" /><Skeleton
              v-for="n in CARDS"
              :key="n"
              class="h-22 w-20 rounded-xl"
            />
          </div>
        </div>
      </div>
    </div>
  </section>

  <div v-if="failed" class="wrap pt-12"><CatalogError /></div>

  <section class="wrap pb-20 pt-12">
    <h2 class="text-3xl sm:text-4xl"><RevealText text="Busque por categoría" /></h2>
    <div class="mt-8 grid auto-rows-[13.5rem] grid-cols-2 gap-4 lg:grid-cols-4">
      <button
        v-for="(item, i) in CATEGORIES"
        :key="item.id"
        v-reveal="i * 70"
        class="group relative isolate overflow-hidden rounded-2xl text-left"
        :class="i === 0 ? 'col-span-2 row-span-2 bg-navy text-white max-lg:row-span-1' : 'tile border'"
        @click="goCatalog({ categories: [item.id] })"
      >
        <template v-if="i === 0"
          ><img
            loading="lazy"
            v-parallax="0.1"
            :src="photoUrl('vapor')"
            alt=""
            class="absolute inset-x-0 -top-[14%] -z-10 h-[128%] w-full object-cover opacity-60 transition-transform duration-700 group-hover:scale-105" /><span
            class="absolute inset-0 -z-10 bg-linear-to-t from-navy via-navy/55 to-transparent"
        /></template>
        <PartPhoto
          v-else
          v-parallax="-0.03"
          :photo="item.photo"
          class="absolute inset-x-0 top-5 mx-auto h-28 w-[72%] transition-transform duration-500 group-hover:scale-110"
        />
        <span
          class="absolute inset-x-5 bottom-4 max-[400px]:inset-x-3 flex items-end justify-between gap-2"
          :class="i > 0 && 'max-sm:flex-col max-sm:items-start max-sm:gap-0'"
        >
          <span class="min-w-0"
            ><span
              class="block font-bold tracking-tight"
              :class="i === 0 ? 'text-2xl sm:text-3xl' : 'text-lg leading-snug max-[400px]:text-[0.95rem]'"
              >{{ item.name }}</span
            ><span
              class="block truncate text-[0.92rem]"
              :class="i === 0 ? 'text-[#d5dfea]' : 'text-muted-foreground max-sm:hidden'"
              >{{ item.hint }}</span
            ></span
          >
          <span
            class="num shrink-0 text-[0.92rem] font-semibold"
            :class="i === 0 ? 'text-white' : 'text-muted-foreground'"
            ><span v-if="products.length" class="pop">{{ count(item.id) }}</span></span
          >
        </span>
      </button>
    </div>
  </section>

  <section v-if="!failed" class="border-y bg-white py-20">
    <div class="wrap">
      <div class="flex flex-wrap items-end justify-between gap-5">
        <h2 class="text-3xl sm:text-4xl"><RevealText text="Piezas del catálogo" /></h2>
        <Tabs v-model="tab" class="max-w-full"
          ><TabsList class="!h-auto max-w-full flex-wrap justify-start gap-1"
            ><TabsTrigger
              v-for="item in CATEGORIES"
              :key="item.id"
              :value="item.id"
              class="h-10 flex-none px-4 text-[0.95rem] max-lg:h-11"
              >{{ item.name }}</TabsTrigger
            ></TabsList
          ></Tabs
        >
      </div>
      <div v-reveal class="mt-8 grid gap-5 lg:grid-cols-[19rem_1fr]">
        <aside class="relative isolate flex flex-col overflow-hidden rounded-2xl bg-navy p-6 text-white">
          <img
            loading="lazy"
            v-parallax="0.1"
            :src="photoUrl('llaves')"
            alt=""
            class="absolute inset-x-0 -top-[14%] -z-10 h-[128%] w-full object-cover opacity-20"
          />
          <h3 class="text-2xl">Quedan pocas</h3>
          <p class="mt-2 text-[#ccd8e5]">Piezas por debajo de su stock mínimo.</p>
          <ul class="mt-5 divide-y divide-white/15">
            <template v-if="loading"
              ><li v-for="n in CARDS" :key="n" class="flex justify-between py-4 opacity-25">
                <Skeleton class="h-4 w-40" /><Skeleton class="h-4 w-5" /></li
            ></template>
            <li v-for="item in attention" :key="item.sku">
              <RouterLink
                :to="{ name: ROUTE.PRODUCT, params: { sku: item.sku } }"
                class="flex items-center justify-between gap-3 py-3 hover:text-glow"
                ><span class="truncate">{{ item.name }}</span
                ><strong class="num">{{ item.stock }}</strong></RouterLink
              >
            </li>
          </ul>
          <Button class="mt-auto h-11 w-full max-lg:mt-5" @click="goCatalog({ statuses: [STOCK_STATUS.LOW] })"
            >Ver todas</Button
          >
        </aside>
        <div class="grid grid-cols-2 gap-5 max-sm:gap-3 lg:grid-cols-3">
          <template v-if="loading"><ProductCardSkeleton v-for="n in CARDS" :key="n" /></template
          ><ProductCard v-for="(item, i) in shown" :key="item.sku" :style="{ '--i': i }" class="rise" :product="item" />
        </div>
      </div>
    </div>
  </section>

  <ScrollStory />

  <section class="wrap grid gap-4 py-20 lg:grid-cols-[1.35fr_1fr]">
    <button
      v-for="panel in [
        { title: 'Repuestos para lavadoras', photo: 'lavanderia', ids: WASHERS },
        { title: 'Repuestos para secadoras', photo: 'secadoras', ids: DRYERS },
      ]"
      :key="panel.title"
      v-reveal
      class="group relative isolate h-80 overflow-hidden rounded-2xl text-left text-white"
      @click="goCatalog({ equipment: [...panel.ids] })"
    >
      <img
        loading="lazy"
        v-parallax="0.12"
        :src="photoUrl(panel.photo)"
        alt=""
        class="absolute inset-x-0 -top-[14%] -z-10 h-[128%] w-full object-cover transition-transform duration-700 group-hover:scale-105"
      /><span class="absolute inset-0 -z-10 bg-linear-to-t from-navy/95 via-navy/45 to-navy/10" />
      <span class="absolute inset-x-6 bottom-6"
        ><span class="block text-2xl font-bold tracking-tight sm:text-3xl">{{ panel.title }}</span
        ><span class="mt-2 flex items-center gap-2 font-medium"
          >Ver piezas compatibles<AppIcon
            name="arrow-right"
            class="text-glow transition-transform group-hover:translate-x-1.5" /></span
      ></span>
    </button>
  </section>

  <section v-if="products.length" class="pb-20">
    <div class="wrap mb-7 flex flex-wrap items-end justify-between gap-4">
      <h2 class="text-3xl sm:text-4xl"><RevealText :text="`Los ${products.length} repuestos`" /></h2>
      <Button variant="outline" class="group h-12 bg-white px-5 text-base" @click="goCatalog({})"
        >Ver el catálogo<AppIcon name="arrow-right" class="transition-transform group-hover:translate-x-1"
      /></Button>
    </div>
    <PartStrip :products="products" />
  </section>

  <section class="relative isolate overflow-hidden bg-navy text-white">
    <img
      loading="lazy"
      v-parallax="0.16"
      :src="photoUrl('puerta')"
      alt=""
      class="absolute -top-[14%] left-0 -z-10 h-[128%] w-full object-cover opacity-35 lg:w-1/2"
    />
    <div class="absolute inset-0 -z-10 bg-linear-to-l from-navy via-navy/90 to-navy/20" />
    <div class="wrap grid py-20 lg:grid-cols-2">
      <div v-reveal class="lg:col-start-2">
        <h2 class="text-3xl sm:text-4xl"><RevealText text="Cuéntenos la falla, no la referencia" /></h2>
        <p class="mt-4 max-w-[48ch] text-lg text-[#ccd8e5]">
          {{ ASSISTANT.NAME }}, nuestra asistente virtual, relaciona el problema con las piezas del catálogo y le
          muestra precio y existencias.
        </p>
        <div class="mt-7 grid gap-2.5">
          <button
            v-for="question in SUGGESTIONS"
            :key="question"
            class="group flex min-h-11 items-center justify-between gap-4 rounded-lg border border-white/20 bg-navy/60 px-4 py-2 text-[0.95rem] text-left font-medium transition hover:border-glow hover:bg-navy"
            @click="ask(question)"
          >
            {{ question
            }}<AppIcon name="arrow-right" class="text-glow transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
