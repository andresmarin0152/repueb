<script setup lang="ts">
import { computed } from 'vue'
import { formatDay } from '@/shared/lib/format'
import { niceMax, type DayFlow } from '../dashboard.service'

const props = defineProps<{ days: DayFlow[] }>()
const SERIES = [
  { id: 'in', label: 'Entradas', color: 'bg-[#1f6fb5]' },
  { id: 'out', label: 'Salidas', color: 'bg-primary' },
] as const
const LABEL_EVERY = 3
const max = computed(() => niceMax(Math.max(1, ...props.days.flatMap((day) => [day.in, day.out]))))
const ticks = computed(() => [max.value, max.value / 2, 0])
const total = (id: 'in' | 'out') => props.days.reduce((sum, day) => sum + day[id], 0)
const describe = (day: DayFlow) => `${formatDay(day.date)}: ${day.in} entradas, ${day.out} salidas`
const side = (i: number) => (i < 2 ? 'left-0' : i > props.days.length - 3 ? 'right-0' : 'left-1/2 -translate-x-1/2')
</script>

<template>
  <figure>
    <figcaption class="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
      <div>
        <h2 class="text-xl">Movimiento de unidades</h2>
        <p class="mt-1.5 text-[0.95rem] text-muted-foreground">Últimos {{ days.length }} días, sin ajustes</p>
      </div>
      <ul class="flex gap-5">
        <li v-for="item in SERIES" :key="item.id" class="text-[0.95rem]">
          <span class="flex items-center gap-2 text-muted-foreground"
            ><span class="size-2.5 rounded-[3px]" :class="item.color" />{{ item.label }}</span
          ><strong class="block text-xl">{{ total(item.id) }}</strong>
        </li>
      </ul>
    </figcaption>
    <div class="mt-6 flex gap-3">
      <div
        class="num flex h-[14.25rem] -translate-y-2.5 flex-col xl:h-[17.25rem] justify-between text-right text-sm leading-5 text-muted-foreground"
        aria-hidden="true"
      >
        <span v-for="tick in ticks" :key="tick">{{ tick }}</span>
      </div>
      <div class="min-w-0 flex-1">
        <div class="relative h-52 xl:h-64">
          <div class="absolute inset-0 flex flex-col justify-between" aria-hidden="true">
            <span v-for="tick in ticks" :key="tick" class="h-px bg-[#e3e9ef]" />
          </div>
          <div class="absolute inset-0 flex">
            <div
              v-for="(day, i) in days"
              :key="day.date.getTime()"
              class="group relative flex flex-1 items-end justify-center gap-0.5 rounded-md !outline-none transition-colors hover:bg-secondary/60 focus-visible:bg-secondary"
              tabindex="0"
              role="img"
              :aria-label="describe(day)"
            >
              <span
                v-for="item in SERIES"
                :key="item.id"
                class="bar w-[38%] max-w-4 rounded-t transition-[height] duration-500"
                :class="item.color"
                :style="{ height: `${(day[item.id] / max) * 100}%`, '--i': i }"
              />
              <span
                class="pointer-events-none absolute top-1 z-10 whitespace-nowrap rounded-lg bg-navy px-3 py-2 text-sm text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                :class="side(i)"
                ><span class="block text-[#c1cfde]">{{ formatDay(day.date) }}</span
                ><span v-for="item in SERIES" :key="item.id" class="num mt-0.5 flex items-center gap-2"
                  ><span class="h-0.5 w-3 rounded" :class="item.id === 'in' ? 'bg-[#6fb1ea]' : 'bg-glow'" /><strong>{{
                    day[item.id]
                  }}</strong
                  >{{ item.label.toLowerCase() }}</span
                ></span
              >
            </div>
          </div>
        </div>
        <div class="mt-2 flex text-sm text-muted-foreground" aria-hidden="true">
          <span v-for="(day, i) in days" :key="day.date.getTime()" class="relative h-5 flex-1"
            ><span
              v-if="(days.length - 1 - i) % LABEL_EVERY === 0"
              class="absolute right-1/2 translate-x-1/2 whitespace-nowrap"
              :class="i === days.length - 1 && '!right-0 !translate-x-0'"
              >{{ i === days.length - 1 ? 'Hoy' : day.date.getDate() }}</span
            ></span
          >
        </div>
      </div>
    </div>
  </figure>
</template>

<style scoped>
.bar {
  transform-origin: bottom;
  animation: up 0.7s cubic-bezier(0.2, 0.7, 0.2, 1) calc(var(--i) * 35ms) backwards;
}
@keyframes up {
  from {
    transform: scaleY(0);
  }
}
</style>
