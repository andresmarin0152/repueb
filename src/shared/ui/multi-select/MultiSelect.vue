<script setup lang="ts" generic="T extends string">
import { computed, ref } from 'vue'
import { Button } from '@/shared/ui/button'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/shared/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover'
import AppIcon from '@/shared/ui/AppIcon.vue'
import type { IconName } from '@/shared/ui/icons'

const props = withDefaults(
  defineProps<{
    label: string
    placeholder: string
    options: { value: T; label: string; count?: number }[]
    icon?: IconName
    maxVisible?: number
  }>(),
  { icon: undefined, maxVisible: 1 },
)
const selected = defineModel<T[]>({ required: true })
const open = ref(false)
const chosen = computed(() => props.options.filter((option) => selected.value.includes(option.value)))
const hidden = computed(() => Math.max(0, chosen.value.length - props.maxVisible))
const toggle = (value: T) => {
  selected.value = selected.value.includes(value)
    ? selected.value.filter((item) => item !== value)
    : [...selected.value, value]
}
</script>

<template>
  <Popover v-model:open="open">
    <PopoverTrigger as-child>
      <Button
        variant="outline"
        role="combobox"
        :aria-expanded="open"
        :aria-label="`${label}: ${chosen.length ? chosen.map((o) => o.label).join(', ') : placeholder}`"
        class="h-12 w-full min-w-0 justify-between gap-2 px-3.5 text-[0.95rem] font-normal shadow-none"
      >
        <span class="flex min-w-0 items-center gap-2.5">
          <AppIcon v-if="icon" :name="icon" class="text-muted-foreground" />
          <span v-if="!chosen.length" class="truncate text-muted-foreground">{{ placeholder }}</span>
          <span
            v-for="option in chosen.slice(0, maxVisible)"
            :key="option.value"
            class="truncate rounded-md bg-navy px-2 py-1 text-sm font-medium text-white"
            >{{ option.label }}</span
          >
          <span v-if="hidden" class="rounded-md bg-secondary px-2 py-1 text-sm font-medium">+{{ hidden }}</span>
        </span>
        <AppIcon
          name="chevron-down"
          class="size-3 text-muted-foreground transition-transform"
          :class="open && 'rotate-180'"
        />
      </Button>
    </PopoverTrigger>
    <PopoverContent align="start" class="w-(--reka-popover-trigger-width) min-w-64 p-0">
      <Command>
        <CommandInput :placeholder="`Buscar en ${label.toLowerCase()}`" />
        <CommandList>
          <CommandEmpty>Sin resultados</CommandEmpty>
          <CommandGroup>
            <CommandItem
              v-for="option in options"
              :key="option.value"
              :value="option.value"
              class="min-h-11 gap-3 px-2.5 text-[0.95rem]"
              @select.prevent="toggle(option.value)"
            >
              <span
                class="grid size-5 shrink-0 place-items-center rounded border"
                :class="selected.includes(option.value) ? 'border-primary bg-primary text-white' : 'border-input'"
              >
                <AppIcon v-if="selected.includes(option.value)" name="check" class="size-3 text-white" />
              </span>
              <span class="flex-1">{{ option.label }}</span>
              <span v-if="option.count !== undefined" class="num text-sm text-muted-foreground">{{
                option.count
              }}</span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
      <div v-if="chosen.length" class="flex items-center justify-between border-t p-2">
        <Button variant="ghost" size="sm" @click="selected = []">Limpiar</Button>
        <Button size="sm" @click="open = false">Listo</Button>
      </div>
    </PopoverContent>
  </Popover>
</template>
