<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { photoUrl } from '@/shared/lib/photos'
import { useScrollProgress } from '@/shared/lib/scroll-motion'

const PHRASE = 'Una pieza pequeña puede detener toda la lavandería. Encuéntrela a tiempo.'
const words = PHRASE.split(' ')
const section = useTemplateRef('section')
useScrollProgress(section)
</script>

<template>
  <section ref="section" class="relative h-[260vh] bg-navy text-white motion-reduce:h-dvh">
    <div class="sticky top-0 isolate grid h-dvh place-items-center overflow-hidden">
      <img
        loading="lazy"
        :src="photoUrl('tambor-cobre')"
        alt=""
        class="story-photo absolute inset-0 -z-10 size-full object-cover"
      />
      <div class="absolute inset-0 -z-10 bg-navy/65" />
      <div class="wrap grid justify-items-center gap-8 text-center max-lg:pb-4 max-lg:pt-20 lg:pt-16">
        <img
          loading="lazy"
          :src="photoUrl('rodamiento-6206')"
          alt=""
          class="story-part size-36 drop-shadow-[0_24px_28px_rgb(0_0_0/60%)] sm:size-52"
        />
        <h2
          class="max-w-[19ch] text-[clamp(2.1rem,5.6vw,4.4rem)]"
          :aria-label="PHRASE"
          :style="{ '--n': words.length }"
        >
          <template v-for="(word, i) in words" :key="i"
            ><span class="story-word" aria-hidden="true" :style="{ '--i': i }">{{ word }}</span
            >{{ ' ' }}</template
          >
        </h2>
      </div>
    </div>
  </section>
</template>

<style scoped>
.story-photo {
  scale: calc(1.45 - 0.45 * var(--p, 0));
}
.story-part {
  rotate: calc(var(--p, 0) * 540deg);
  scale: calc(0.75 + 0.25 * var(--p, 0));
}
.story-word {
  --on: clamp(0, var(--p, 0) / 0.8 * (var(--n) + 1) - var(--i), 1);
  display: inline-block;
  opacity: calc(0.16 + 0.84 * var(--on));
  translate: 0 calc((1 - var(--on)) * 0.18em);
}
</style>
