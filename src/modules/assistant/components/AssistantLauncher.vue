<script setup lang="ts">
import { useIntervalFn, useSessionStorage, useTimeoutFn } from '@vueuse/core'
import { ref, watch } from 'vue'
import AppIcon from '@/shared/ui/AppIcon.vue'
import { ASK, ASSISTANT } from '../assistant.types'
import AssistantAvatar from './AssistantAvatar.vue'
import { useAssistant } from '../useAssistant'

const DELAY_MS = 9000
const { open, ask } = useAssistant()
const greeted = useSessionStorage('repueb-assistant-greeted', false)
const visible = ref(false)
const PEEK_EVERY_MS = 25_000
const PEEK_FOR_MS = 3500
const peeking = ref(false)
const { start: endPeek } = useTimeoutFn(
  () => {
    peeking.value = false
  },
  PEEK_FOR_MS,
  { immediate: false },
)
useIntervalFn(() => {
  peeking.value = true
  endPeek()
}, PEEK_EVERY_MS)
const IDEAS = [ASK.IDEAS, ASK.NO_DRAIN]
const close = () => {
  visible.value = false
  greeted.value = true
}
useTimeoutFn(() => {
  if (!greeted.value && !open.value) visible.value = true
}, DELAY_MS)
watch(open, (isOpen) => {
  if (isOpen) close()
})
</script>

<template>
  <Transition
    mode="out-in"
    enter-active-class="transition duration-500 ease-out"
    enter-from-class="translate-y-8 opacity-0"
    leave-active-class="transition duration-200"
    leave-to-class="translate-y-4 opacity-0"
  >
    <button
      v-if="!visible && !open"
      class="help group fixed bottom-6 right-6 z-30 flex items-center rounded-full bg-primary p-1 text-left text-white shadow-[0_18px_40px_-12px_rgb(8_25_45/60%)] ring-2 ring-white transition hover:-translate-y-1 max-lg:bottom-[5.25rem] max-lg:right-3"
      :class="peeking && 'help-open'"
      :aria-label="`¿Necesita ayuda? Hable con ${ASSISTANT.NAME}, asistente virtual`"
      @click="open = true"
    >
      <AssistantAvatar class="size-10" />
      <span class="help-text"
        ><span class="overflow-hidden whitespace-nowrap text-[0.95rem] font-semibold"
          ><span class="pl-2.5 pr-4">¿Necesita ayuda?</span></span
        ></span
      >
    </button>
    <aside
      v-else-if="visible"
      class="fixed bottom-6 right-6 z-30 w-[21rem] max-w-[calc(100vw-2.75rem)] rounded-2xl bg-white p-4 shadow-[0_24px_60px_-18px_rgb(8_25_45/55%)] ring-1 ring-navy/10 max-lg:bottom-[5.25rem] max-lg:right-3"
      :aria-label="ASSISTANT.FULL_NAME"
    >
      <button
        class="absolute right-1.5 top-1.5 grid size-11 place-items-center rounded-lg text-muted-foreground hover:text-foreground"
        aria-label="Cerrar saludo"
        @click="close"
      >
        <AppIcon name="xmark" />
      </button>
      <div class="flex items-center gap-3 pr-8">
        <AssistantAvatar class="wave size-16" />
        <p role="status">
          <strong class="block">¡Hola! Soy {{ ASSISTANT.NAME }}</strong
          >¿Le ayudo a encontrar su repuesto?
        </p>
      </div>
      <div class="mt-3 grid gap-2">
        <button
          v-for="idea in IDEAS"
          :key="idea"
          class="group flex min-h-11 items-center justify-between rounded-lg bg-secondary px-3.5 text-left text-[0.94rem] font-medium hover:bg-border"
          @click="ask(idea)"
        >
          {{ idea }}<AppIcon name="arrow-right" class="text-primary transition-transform group-hover:translate-x-1" />
        </button>
        <button class="min-h-11 rounded-lg bg-navy font-semibold text-white hover:bg-navy-soft" @click="open = true">
          Hablar con {{ ASSISTANT.NAME }}
        </button>
      </div>
    </aside>
  </Transition>
</template>

<style scoped>
.help-text {
  display: grid;
  grid-template-columns: 0fr;
  transition: grid-template-columns 0.35s ease;
}
.help-open .help-text,
.help:focus-visible .help-text {
  grid-template-columns: 1fr;
}
@media (hover: hover) {
  .help:hover .help-text {
    grid-template-columns: 1fr;
  }
}
</style>
