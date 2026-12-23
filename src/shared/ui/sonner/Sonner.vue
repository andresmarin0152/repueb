<script lang="ts" setup>
import type { ToasterProps } from 'vue-sonner'
import AppIcon from '@/shared/ui/AppIcon.vue'
import { cn } from '@/shared/lib/utils'
import { Toaster as Sonner } from 'vue-sonner'

const props = defineProps<ToasterProps>()
</script>

<template>
  <Sonner
    :class="cn('toaster group', props.class)"
    :style="{
      '--normal-bg': 'var(--popover)',
      '--normal-text': 'var(--popover-foreground)',
      '--normal-border': 'var(--border)',
      '--border-radius': 'var(--radius)',
    }"
    v-bind="props"
  >
    <template #success-icon>
      <AppIcon name="circle-check" class="size-4" />
    </template>
    <template #info-icon>
      <AppIcon name="circle-info" class="size-4" />
    </template>
    <template #warning-icon>
      <AppIcon name="triangle-exclamation" class="size-4" />
    </template>
    <template #error-icon>
      <AppIcon name="circle-exclamation" class="size-4" />
    </template>
    <template #loading-icon>
      <div>
        <AppIcon name="spinner" class="size-4 animate-spin" />
      </div>
    </template>
    <template #close-icon>
      <AppIcon name="xmark" class="size-4" />
    </template>
  </Sonner>
</template>
