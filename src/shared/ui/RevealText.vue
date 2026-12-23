<script setup lang="ts">
import { useIntersectionObserver } from '@vueuse/core'
import { computed, ref, useTemplateRef } from 'vue'

const props = defineProps<{ text: string }>()
const words = computed(() => props.text.split(' '))
const shown = ref(false)
const root = useTemplateRef('root')
const { stop } = useIntersectionObserver(
  root,
  ([entry]) => {
    if (entry?.isIntersecting) {
      shown.value = true
      stop()
    }
  },
  { threshold: 0.4 },
)
</script>

<template>
  <span ref="root" class="block"
    ><template v-for="(word, i) in words" :key="i"
      ><span class="mask"
        ><span class="word" :class="shown && 'word-in'" :style="{ '--i': i }">{{ word }}</span></span
      >{{ ' ' }}</template
    ></span
  >
</template>

<style scoped>
.mask {
  display: inline-block;
  overflow: clip;
  padding-bottom: 0.18em;
  margin-bottom: -0.18em;
  vertical-align: top;
}
.word {
  display: inline-block;
  transform: translateY(115%) rotate(4deg);
  transform-origin: left;
  transition: transform 0.7s cubic-bezier(0.2, 0.7, 0.2, 1) calc(var(--i) * 70ms);
}
.word-in {
  transform: none;
}
</style>
