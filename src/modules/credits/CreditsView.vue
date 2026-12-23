<script setup lang="ts">
import { photoUrl } from '@/shared/lib/photos'
import { PHOTO_CREDITS } from './credits.data'
</script>

<template>
  <div class="wrap max-w-3xl py-12">
    <h1 class="text-3xl sm:text-4xl">Créditos de las fotos</h1>
    <p class="mt-4 text-muted-foreground">
      Estas fotos vienen de Wikimedia Commons. Las de repuestos se recortaron, sin fondo, y conservan su licencia. Las
      demás son de Pixabay, bajo su licencia de contenido.
    </p>
    <ul class="mt-8 divide-y overflow-hidden rounded-2xl border bg-white">
      <li v-for="item in PHOTO_CREDITS" :key="item.photo" class="flex items-center gap-4 p-4">
        <span class="tile size-16 shrink-0 overflow-hidden rounded-lg p-1.5"
          ><img :src="photoUrl(item.photo)" alt="" class="size-full object-contain" /></span
        ><span class="flex-1"
          ><strong class="block">{{ item.author }}</strong
          ><span class="text-muted-foreground">{{ item.license }}</span></span
        ><a
          :href="item.url"
          target="_blank"
          rel="noopener"
          class="font-medium text-primary underline underline-offset-4"
          >Ver original</a
        >
      </li>
    </ul>
  </div>
</template>
