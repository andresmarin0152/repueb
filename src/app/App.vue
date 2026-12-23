<script setup lang="ts">
import 'vue-sonner/style.css'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { AssistantLauncher, AssistantPanel } from '@/modules/assistant'
import { Toaster } from '@/shared/ui/sonner'
import SiteFooter from './SiteFooter.vue'
import SiteHeader from './SiteHeader.vue'
import MobileNav from './MobileNav.vue'

const ADMIN_KEY = 'admin'
const route = useRoute()
const isPanel = computed(() => Boolean(route.meta.admin))
</script>

<template>
  <SiteHeader v-if="!isPanel" />
  <component :is="isPanel ? 'div' : 'main'" class="min-h-dvh"
    ><RouterView v-slot="{ Component, route: current }"
      ><Transition name="page" mode="out-in"
        ><div :key="current.meta.admin ? ADMIN_KEY : current.path">
          <component :is="Component" /></div></Transition></RouterView
  ></component>
  <SiteFooter v-if="!isPanel" />
  <MobileNav />
  <AssistantPanel />
  <AssistantLauncher v-if="!isPanel" />
  <Toaster position="top-center" />
</template>
