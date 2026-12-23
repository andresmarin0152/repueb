<script setup lang="ts">
import { nextTick, ref, useTemplateRef, watch } from 'vue'
import { PartPhoto, useCatalog } from '@/modules/catalog'
import { USES_GEMINI } from '@/shared/config/assistant'
import { ROUTE } from '@/shared/config/routes'
import { formatPrice, formatUnits } from '@/shared/lib/format'
import AppIcon from '@/shared/ui/AppIcon.vue'
import { Button } from '@/shared/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/shared/ui/sheet'
import { AUTHOR, ASSISTANT, QUESTION_MAX_LENGTH, SPECIALIST_LABEL } from '../assistant.types'
import AssistantAvatar from './AssistantAvatar.vue'
import { useAssistant } from '../useAssistant'

const { open, thinking, messages, ask } = useAssistant()
const { findProduct } = useCatalog()
const draft = ref('')
const log = useTemplateRef('log')
const products = (skus: string[] = []) => skus.flatMap((sku) => findProduct(sku) ?? [])
const send = () => {
  ask(draft.value)
  draft.value = ''
}
const toEnd = async () => {
  await nextTick()
  log.value?.scrollTo({ top: log.value.scrollHeight })
}
watch([() => messages.value.length, thinking, open], toEnd)
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent
      class="w-full gap-0 bg-background sm:max-w-[27rem] [&>button]:right-2 [&>button]:top-3 [&>button]:grid [&>button]:size-11 [&>button]:place-items-center [&>button]:text-white [&>button]:opacity-100"
    >
      <div class="flex items-center gap-3.5 bg-navy p-4 pr-14 text-white">
        <AssistantAvatar class="wave size-14 rounded-full ring-2 ring-white/25" /><span
          ><SheetTitle class="text-lg text-white">{{ ASSISTANT.NAME }}</SheetTitle
          ><SheetDescription class="text-[0.92rem] text-[#c1cfde]">{{ ASSISTANT.ROLE }}</SheetDescription></span
        >
      </div>
      <div ref="log" class="flex flex-1 flex-col gap-3 overflow-y-auto p-4" aria-live="polite">
        <template v-for="message in messages" :key="message.id">
          <p
            v-if="message.author === AUTHOR.USER"
            class="rise max-w-[85%] self-end rounded-2xl rounded-br-md bg-navy px-4 py-3 text-white"
          >
            {{ message.text }}
          </p>
          <div v-else class="rise flex items-start gap-2.5">
            <AssistantAvatar class="size-9" />
            <div class="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)] gap-2">
              <span
                v-if="message.specialist"
                class="flex items-center gap-1.5 text-sm font-medium text-muted-foreground"
                ><AppIcon name="wrench" class="size-3 text-primary" />{{ SPECIALIST_LABEL[message.specialist]
                }}<template v-if="message.fromAi"> · Respuesta con IA</template></span
              >
              <p class="w-fit rounded-2xl rounded-bl-md border bg-white px-4 py-3">{{ message.text }}</p>
              <RouterLink
                v-for="item in products(message.skus)"
                :key="item.sku"
                :to="{ name: ROUTE.PRODUCT, params: { sku: item.sku } }"
                class="flex items-center gap-3.5 rounded-xl border bg-white p-2.5 transition hover:border-navy/40 hover:shadow-md"
                @click="open = false"
              >
                <span class="tile size-16 shrink-0 rounded-lg p-2 max-sm:size-14"
                  ><PartPhoto :photo="item.photo" class="size-full"
                /></span>
                <span class="min-w-0 flex-1"
                  ><span class="block font-semibold leading-snug">{{ item.name }}</span
                  ><span class="num mt-1 flex flex-wrap justify-between gap-x-2 text-[0.92rem]"
                    ><strong>{{ formatPrice(item.price) }}</strong
                    ><span :class="item.stock ? 'text-ok' : 'text-out'">{{
                      item.stock ? formatUnits(item.stock) : 'Agotado'
                    }}</span></span
                  ></span
                >
              </RouterLink>
              <div
                v-if="message.id === messages.length - 1 && message.suggestions?.length && !thinking"
                class="mt-1 flex flex-wrap gap-2"
                aria-label="Ideas para seguir"
                role="group"
              >
                <button
                  v-for="(idea, i) in message.suggestions"
                  :key="idea"
                  :style="{ '--i': i + 2 }"
                  class="rise min-h-10 rounded-3xl border border-primary/35 bg-white px-4 py-2 text-left leading-snug text-[0.92rem] font-medium text-primary transition-colors hover:bg-primary hover:text-white"
                  @click="ask(idea)"
                >
                  {{ idea }}
                </button>
              </div>
            </div>
          </div>
        </template>
        <div v-if="thinking" class="rise flex items-center gap-2.5">
          <AssistantAvatar class="size-9" />
          <div
            class="flex h-12 w-fit items-center gap-1.5 rounded-2xl rounded-bl-md border bg-white px-4"
            role="status"
          >
            <span class="sr-only">Buscando en el catálogo</span
            ><i v-for="n in 3" :key="n" class="dot size-2 rounded-full bg-primary" :style="{ '--i': n }" />
          </div>
        </div>
      </div>
      <div class="border-t bg-white p-4">
        <form class="flex gap-2.5" @submit.prevent="send">
          <input
            v-model="draft"
            :maxlength="QUESTION_MAX_LENGTH"
            aria-label="Su pregunta"
            :placeholder="`Escríbale a ${ASSISTANT.NAME}`"
            class="h-12 min-w-0 flex-1 rounded-lg border border-input px-4"
          /><Button type="submit" class="size-12" :disabled="!draft.trim() || thinking" aria-label="Enviar"
            ><AppIcon name="send"
          /></Button>
        </form>
        <p v-if="USES_GEMINI" class="mt-2.5 text-sm text-muted-foreground">
          Responde con IA de Google y puede equivocarse. No escriba datos personales.
        </p>
      </div>
    </SheetContent>
  </Sheet>
</template>
