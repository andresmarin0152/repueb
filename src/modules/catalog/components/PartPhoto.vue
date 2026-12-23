<script setup lang="ts">
import { ref } from 'vue'
import { photoUrl } from '@/shared/lib/photos'

defineProps<{ photo: string; name?: string }>()
const ready = ref(false)
</script>

<template>
  <img
    :src="photoUrl(photo)"
    :alt="name ?? ''"
    class="part"
    :class="ready ? 'photo-in' : 'opacity-0'"
    decoding="async"
    loading="lazy"
    @load="ready = true"
    @error="ready = true"
  />
</template>
