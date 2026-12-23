<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ASSISTANT, AssistantAvatar, useAssistant } from '@/modules/assistant'
import { MovementDialog, PurchaseDialog } from '@/modules/inventory'
import { useRole } from '@/modules/role'
import { ROUTE } from '@/shared/config/routes'
import { formatPrice, formatUnits } from '@/shared/lib/format'
import { setPageTitle } from '@/shared/lib/title'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/shared/ui/accordion'
import AppIcon from '@/shared/ui/AppIcon.vue'
import RevealText from '@/shared/ui/RevealText.vue'
import { Button } from '@/shared/ui/button'
import { vTilt } from '@/shared/lib/tilt'
import { vReveal } from '@/shared/lib/reveal'
import { relatedProducts } from './catalog.service'
import { CATEGORIES, EQUIPMENT_LABEL } from './catalog.types'
import CatalogError from './components/CatalogError.vue'
import PartPhoto from './components/PartPhoto.vue'
import ProductCard from './components/ProductCard.vue'
import ProductDetailSkeleton from './components/ProductDetailSkeleton.vue'
import StockBadge from './components/StockBadge.vue'
import StockMeter from './components/StockMeter.vue'
import { useCatalog } from './useCatalog'

const RELATED = 4
const SECTIONS = ['descripcion', 'equipos']
const props = defineProps<{ sku: string }>()
const { products, loading, failed, findProduct, applyFilters } = useCatalog()
const { isAdmin } = useRole()
const dialog = ref(false)
const { ask } = useAssistant()
const router = useRouter()
const quantity = ref(1)
const product = computed(() => findProduct(props.sku))
const category = computed(() => CATEGORIES.find((item) => item.id === product.value?.category))
const related = computed(() => (product.value ? relatedProducts(products.value, product.value, RELATED) : []))
const setQuantity = (value: number) => {
  quantity.value = Math.min(Math.max(1, Math.trunc(value) || 1), Math.max(1, product.value?.stock ?? 1))
}
const typeQuantity = (event: Event) => {
  const field = event.target as HTMLInputElement
  setQuantity(Number(field.value))
  field.value = String(quantity.value)
}
const openCategory = () => {
  if (category.value) {
    applyFilters({ categories: [category.value.id] })
    router.push({ name: ROUTE.CATALOG })
  }
}
watch(
  product,
  (part) => {
    if (part) setPageTitle(part.name)
  },
  { immediate: true },
)
watch(
  () => product.value?.stock,
  () => {
    setQuantity(quantity.value)
  },
)
watch(
  () => props.sku,
  () => {
    quantity.value = 1
    dialog.value = false
  },
)
</script>

<template>
  <div class="wrap py-8">
    <template v-if="product">
      <nav class="flex items-center gap-2.5 text-[0.95rem] text-muted-foreground" aria-label="Ruta">
        <RouterLink class="hover:text-foreground" :to="{ name: ROUTE.CATALOG }" @click="applyFilters()"
          >Catálogo</RouterLink
        ><AppIcon name="chevron-right" class="size-2.5" /><button class="hover:text-foreground" @click="openCategory">
          {{ category?.name }}
        </button>
      </nav>
      <div class="mt-5 grid gap-5 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
        <div class="rise min-w-0 max-lg:contents">
          <div
            v-tilt="6"
            class="tile relative grid aspect-[1.2] max-lg:aspect-[2] transition-transform duration-300 ease-out place-items-center overflow-hidden rounded-2xl border"
          >
            <PartPhoto :photo="product.photo" :name="product.name" class="absolute inset-0 m-auto h-[74%] w-[78%]" />
          </div>
          <dl
            class="mt-4 max-lg:order-last max-lg:mt-0 grid grid-cols-3 divide-x max-[430px]:grid-cols-1 max-[430px]:divide-x-0 max-[430px]:divide-y overflow-hidden rounded-xl border bg-white"
          >
            <div
              v-for="[label, value] in product.specs"
              :key="label"
              class="p-4 max-sm:p-3 max-[430px]:flex max-[430px]:justify-between max-[430px]:gap-4"
            >
              <dt class="text-sm text-muted-foreground">{{ label }}</dt>
              <dd class="mt-0.5 font-semibold leading-snug [overflow-wrap:anywhere] max-sm:text-[0.92rem]">
                {{ value }}
              </dd>
            </div>
          </dl>
        </div>
        <div class="rise min-w-0" style="--i: 1">
          <span class="num text-muted-foreground">Ref. {{ product.sku }}</span>
          <h1 class="mt-1.5 text-3xl sm:text-[2.6rem]">{{ product.name }}</h1>
          <strong class="num mt-5 block text-3xl font-bold tracking-tight">{{ formatPrice(product.price) }}</strong>
          <Button v-if="isAdmin" class="mt-4 h-12 w-full text-base" @click="dialog = true"
            ><AppIcon name="boxes" />Registrar movimiento</Button
          >
          <div v-else class="mt-4 flex flex-wrap gap-3">
            <div class="flex h-13 items-center rounded-lg border bg-white">
              <button
                class="size-12 disabled:opacity-35"
                :disabled="quantity <= 1"
                aria-label="Quitar una"
                @click="setQuantity(quantity - 1)"
              >
                <AppIcon name="minus" /></button
              ><input
                :value="quantity"
                type="number"
                inputmode="numeric"
                min="1"
                :max="product.stock"
                :disabled="!product.stock"
                aria-label="Cantidad"
                class="num h-full w-12 appearance-none bg-transparent text-center text-lg font-semibold [-moz-appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                @change="typeQuantity"
              /><button
                class="size-12 disabled:opacity-35"
                :disabled="quantity >= product.stock"
                aria-label="Agregar una"
                @click="setQuantity(quantity + 1)"
              >
                <AppIcon name="plus" />
              </button>
            </div>
            <Button class="h-13 flex-1 basis-44 text-base" :disabled="!product.stock" @click="dialog = true"
              ><AppIcon name="cart" />{{ product.stock ? 'Simular compra' : 'Agotado' }}</Button
            >
          </div>
          <div class="mt-4 rounded-xl border bg-white p-5">
            <div class="mb-4 flex items-center justify-between">
              <strong :key="product.stock" class="num pop text-lg">{{
                product.stock ? formatUnits(product.stock) : 'Sin existencias'
              }}</strong><StockBadge :product="product" />
            </div>
            <StockMeter :product="product" />
            <p class="num mt-3 text-sm text-muted-foreground">
              La marca indica el stock mínimo: {{ product.minStock }}
            </p>
          </div>
          <Button
            variant="outline"
            class="mt-3 h-12 w-full bg-white text-base"
            @click="ask(`¿Para qué sirve ${product.sku}?`)"
            ><AssistantAvatar class="size-8" />Preguntarle a {{ ASSISTANT.NAME }}</Button
          >
          <Accordion type="multiple" :default-value="SECTIONS" class="mt-6 border-t">
            <AccordionItem :value="SECTIONS[0]"
              ><AccordionTrigger class="text-base font-semibold">Descripción</AccordionTrigger
              ><AccordionContent class="text-base text-muted-foreground">{{
                product.description
              }}</AccordionContent></AccordionItem
            >
            <AccordionItem :value="SECTIONS[1]"
              ><AccordionTrigger class="text-base font-semibold">Equipos compatibles</AccordionTrigger
              ><AccordionContent class="flex flex-wrap gap-2"
                ><span
                  v-for="id in product.equipment"
                  :key="id"
                  class="rounded-md bg-secondary px-3 py-1.5 text-[0.94rem] font-medium"
                  >{{ EQUIPMENT_LABEL[id] }}</span
                ></AccordionContent
              ></AccordionItem
            >
          </Accordion>
        </div>
      </div>
      <MovementDialog v-if="isAdmin" v-model:open="dialog" :product="product" />
      <PurchaseDialog v-else v-model:open="dialog" :product="product" :quantity="quantity" @bought="quantity = 1" />
      <section v-reveal class="pb-10 pt-16">
        <h2 class="text-2xl sm:text-3xl"><RevealText text="Para los mismos equipos" /></h2>
        <div class="mt-6 grid grid-cols-2 gap-5 max-sm:gap-3 lg:grid-cols-4">
          <ProductCard v-for="item in related" :key="item.sku" :product="item" />
        </div>
      </section>
    </template>
    <ProductDetailSkeleton v-else-if="loading" />
    <CatalogError v-else-if="failed" />
    <div v-else class="grid justify-items-center gap-4 py-24 text-center">
      <h1 class="text-3xl">No encontramos este repuesto</h1>
      <Button as-child><RouterLink :to="{ name: ROUTE.CATALOG }">Ir al catálogo</RouterLink></Button>
    </div>
  </div>
</template>
