<script setup lang="ts">
import { computed } from 'vue'
import { formatPrice } from '@/shared/lib/format'
import { Checkbox } from '@/shared/ui/checkbox'
import { MultiSelect } from '@/shared/ui/multi-select'
import { Slider } from '@/shared/ui/slider'
import { stockStatus } from '../catalog.service'
import {
  CATEGORIES,
  EQUIPMENT_LABEL,
  PRICE_LIMIT,
  STATUS_LABEL,
  type EquipmentId,
  type Product,
  type ProductFilters,
  type StockStatus,
} from '../catalog.types'

const props = defineProps<{ products: Product[] }>()
const filters = defineModel<ProductFilters>({ required: true })
const categoryOptions = computed(() =>
  CATEGORIES.map(({ id, name }) => ({
    value: id,
    label: name,
    count: props.products.filter((item) => item.category === id).length,
  })),
)
const equipmentOptions = computed(() =>
  (Object.keys(EQUIPMENT_LABEL) as EquipmentId[]).map((id) => ({
    value: id,
    label: EQUIPMENT_LABEL[id],
    count: props.products.filter((item) => item.equipment.includes(id)).length,
  })),
)
const statusOptions = computed(() =>
  (Object.keys(STATUS_LABEL) as StockStatus[]).map((id) => ({
    id,
    label: STATUS_LABEL[id],
    count: props.products.filter((item) => stockStatus(item) === id).length,
  })),
)
const setStatus = (id: StockStatus, on: boolean) => {
  filters.value.statuses = on ? [...filters.value.statuses, id] : filters.value.statuses.filter((item) => item !== id)
}
const setPrice = (value?: number[]) => {
  if (value?.length === 2) filters.value.price = [value[0], value[1]]
}
</script>

<template>
  <div class="grid gap-6">
    <div class="grid gap-2">
      <span class="font-semibold">Categoría</span
      ><MultiSelect v-model="filters.categories" label="Categoría" placeholder="Todas" :options="categoryOptions" />
    </div>
    <div class="grid gap-2">
      <span class="font-semibold">Equipo</span
      ><MultiSelect v-model="filters.equipment" label="Equipo" placeholder="Todos" :options="equipmentOptions" />
    </div>
    <fieldset class="border-t pt-5">
      <legend class="sr-only">Existencias</legend>
      <span class="font-semibold">Existencias</span>
      <label
        v-for="option in statusOptions"
        :key="option.id"
        :for="`estado-${option.id}`"
        class="mt-1 flex min-h-10 items-center gap-3"
      >
        <Checkbox
          :id="`estado-${option.id}`"
          class="size-5"
          :model-value="filters.statuses.includes(option.id)"
          @update:model-value="setStatus(option.id, $event === true)"
        />
        <span class="flex-1">{{ option.label }}</span><span class="num text-sm text-muted-foreground">{{
          option.count
        }}</span>
      </label>
    </fieldset>
    <div class="border-t pt-5">
      <span class="font-semibold">Precio</span>
      <Slider
        class="my-5"
        :model-value="filters.price"
        :min="PRICE_LIMIT.MIN"
        :max="PRICE_LIMIT.MAX"
        :step="PRICE_LIMIT.STEP"
        aria-label="Rango de precio"
        @update:model-value="setPrice"
      />
      <div class="num flex justify-between text-[0.94rem]">
        <span>{{ formatPrice(filters.price[0]) }}</span><span
          >{{ formatPrice(filters.price[1]) }}{{ filters.price[1] === PRICE_LIMIT.MAX ? ' o más' : '' }}</span
        >
      </div>
    </div>
  </div>
</template>
