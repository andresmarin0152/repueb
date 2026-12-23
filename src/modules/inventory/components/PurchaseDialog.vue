<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { PartPhoto, type Product } from '@/modules/catalog'
import { ROUTE } from '@/shared/config/routes'
import { formatPrice, formatUnits } from '@/shared/lib/format'
import AppIcon from '@/shared/ui/AppIcon.vue'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog'
import { REASON } from '../inventory.types'
import { useInventory } from '../useInventory'

const props = defineProps<{ product: Product; quantity: number }>()
const emit = defineEmits<{ bought: [] }>()
const open = defineModel<boolean>('open', { required: true })
const { register } = useInventory()
const router = useRouter()
const saving = ref(false)
const receipt = ref<{ quantity: number; total: number; stockAfter: number }>()
const summary = computed(
  () =>
    receipt.value ?? {
      quantity: props.quantity,
      total: props.product.price * props.quantity,
      stockAfter: Math.max(0, props.product.stock - props.quantity),
    },
)
const soldOut = computed(() => !receipt.value && !saving.value && !props.product.stock)
const heading = computed(() => {
  if (receipt.value) return { title: 'Compra realizada con éxito', text: 'Las existencias ya se actualizaron.' }
  if (soldOut.value) return { title: 'Este repuesto se agotó', text: 'No quedan unidades disponibles.' }
  return { title: 'Confirme su compra', text: 'Revise su pedido. No se hace ningún cobro en línea.' }
})
watch(open, (isOpen) => {
  if (isOpen) receipt.value = undefined
})

const confirm = async () => {
  if (saving.value) return
  saving.value = true
  const order = { ...summary.value }
  const error = await register({ sku: props.product.sku, reason: REASON.PURCHASE, quantity: order.quantity })
  saving.value = false
  if (error) {
    toast.error(error)
    return
  }
  receipt.value = order
  emit('bought')
}
const seePanel = () => {
  open.value = false
  router.push({ name: ROUTE.DASHBOARD })
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="sm:max-w-md">
      <DialogHeader class="text-left">
        <span v-if="receipt" class="rise mb-2 grid size-12 place-items-center rounded-full bg-ok-soft text-ok"
          ><AppIcon name="check" class="size-5"
        /></span>
        <DialogTitle class="text-xl">{{ heading.title }}</DialogTitle>
        <DialogDescription class="text-base">{{ heading.text }}</DialogDescription>
      </DialogHeader>
      <div class="flex items-center gap-4 rounded-xl border p-3">
        <span class="tile size-16 shrink-0 rounded-lg p-2"><PartPhoto :photo="product.photo" class="size-full" /></span
        ><span class="min-w-0"
          ><strong class="block font-semibold leading-snug">{{ product.name }}</strong
          ><span class="num text-sm text-muted-foreground">Ref. {{ product.sku }}</span></span
        >
      </div>
      <dl v-if="!soldOut" class="num grid gap-2.5">
        <div class="flex justify-between gap-4">
          <dt class="text-muted-foreground">Precio por unidad</dt>
          <dd class="shrink-0">{{ formatPrice(product.price) }}</dd>
        </div>
        <div class="flex justify-between gap-4">
          <dt class="text-muted-foreground">Cantidad</dt>
          <dd class="shrink-0">{{ formatUnits(summary.quantity) }}</dd>
        </div>
        <div class="flex justify-between gap-4">
          <dt class="text-muted-foreground">{{ receipt ? 'Quedan disponibles' : 'Quedarán disponibles' }}</dt>
          <dd class="shrink-0">{{ formatUnits(summary.stockAfter) }}</dd>
        </div>
        <div class="flex items-baseline justify-between gap-4 border-t pt-3">
          <dt class="font-semibold">Total</dt>
          <dd class="text-2xl font-bold tracking-tight">{{ formatPrice(summary.total) }}</dd>
        </div>
      </dl>
      <div v-if="receipt" class="grid gap-2 sm:grid-cols-2">
        <Button variant="outline" class="h-11 text-[0.95rem]" @click="seePanel">Ver en el panel</Button
        ><Button class="h-11 text-[0.95rem]" @click="open = false">Seguir comprando</Button>
      </div>
      <Button v-else-if="soldOut" class="h-11 text-[0.95rem]" @click="open = false">Entendido</Button>
      <Button v-else class="h-11 text-[0.95rem]" :disabled="saving || quantity > product.stock" @click="confirm"
        >Confirmar compra</Button
      >
    </DialogContent>
  </Dialog>
</template>
