<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { toast } from 'vue-sonner'
import { PartPhoto, type Product } from '@/modules/catalog'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog'
import { Tabs, TabsList, TabsTrigger } from '@/shared/ui/tabs'
import { errorMessage, movementErrorCode, nextStock, reasonsFor } from '../inventory.service'
import { MOVEMENT, MOVEMENT_LABEL, REASONS, type MovementType, type PublicReasonId } from '../inventory.types'
import { useInventory } from '../useInventory'

const props = withDefaults(defineProps<{ product?: Product; start?: MovementType }>(), { start: MOVEMENT.OUT })
const open = defineModel<boolean>('open', { required: true })
const { register } = useInventory()
const type = ref<MovementType>(MOVEMENT.OUT)
const quantity = ref<number | ''>(1)
const defaultReason = (of: MovementType) => reasonsFor(of)[0]!
const reason = ref<PublicReasonId>(defaultReason(MOVEMENT.OUT))
const input = computed(() => ({ reason: reason.value, quantity: quantity.value === '' ? Number.NaN : quantity.value }))
const error = computed(() => {
  const code = props.product && movementErrorCode(props.product.stock, input.value)
  return code ? errorMessage(code, props.product?.stock ?? 0) : ''
})
const after = computed(() => {
  const value = nextStock(props.product?.stock ?? 0, input.value)
  return Number.isInteger(value) && value >= 0 ? value : '–'
})
const FIELD = 'mt-1.5 h-12 w-full rounded-lg border border-input bg-white px-4 font-normal'
watch(open, (isOpen) => {
  if (isOpen) {
    type.value = props.start
    quantity.value = 1
    reason.value = defaultReason(props.start)
  }
})
watch(type, (value) => {
  reason.value = defaultReason(value)
})
const saving = ref(false)
const save = async () => {
  if (!props.product || error.value || saving.value) return
  saving.value = true
  const failure = await register({ sku: props.product.sku, ...input.value })
  saving.value = false
  if (failure) {
    toast.error(failure)
    return
  }
  open.value = false
  toast.success('Movimiento guardado')
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent v-if="product" class="sm:max-w-md">
      <DialogHeader class="flex-row items-center gap-4 text-left"
        ><span class="tile size-16 shrink-0 rounded-lg p-2"><PartPhoto :photo="product.photo" class="size-full" /></span
        ><span
          ><DialogTitle class="text-xl">Registrar movimiento</DialogTitle
          ><DialogDescription class="mt-1 text-base">{{ product.name }}</DialogDescription></span
        ></DialogHeader
      >
      <form class="grid gap-4" @submit.prevent="save">
        <Tabs v-model="type"
          ><TabsList class="h-12 w-full"
            ><TabsTrigger v-for="(label, id) in MOVEMENT_LABEL" :key="id" :value="id" class="h-10 text-base">{{
              label
            }}</TabsTrigger></TabsList
          ></Tabs
        >
        <label class="font-medium" for="cantidad"
          >{{ type === MOVEMENT.ADJUST ? 'Cantidad contada' : 'Cantidad'
          }}<input
            id="cantidad"
            v-model.number="quantity"
            type="number"
            inputmode="numeric"
            min="0"
            step="1"
            :class="FIELD"
            :aria-invalid="Boolean(error)"
            aria-describedby="movimiento-error"
        /></label>
        <label class="font-medium" for="motivo"
          >Motivo<select id="motivo" v-model="reason" :class="FIELD">
            <option v-for="id in reasonsFor(type)" :key="id" :value="id">{{ REASONS[id].label }}</option>
          </select></label
        >
        <div class="num grid grid-cols-2 divide-x rounded-lg bg-secondary text-center">
          <div class="p-3">
            <span class="block text-sm text-muted-foreground">Ahora hay</span
            ><strong class="text-2xl">{{ product.stock }}</strong>
          </div>
          <div class="p-3">
            <span class="block text-sm text-muted-foreground">Quedarán</span
            ><strong class="text-2xl">{{ after }}</strong>
          </div>
        </div>
        <p id="movimiento-error" class="min-h-6 text-[0.95rem] font-medium text-out" role="alert">{{ error }}</p>
        <Button type="submit" class="h-12 text-base" :disabled="Boolean(error) || saving">Guardar movimiento</Button>
      </form>
    </DialogContent>
  </Dialog>
</template>
