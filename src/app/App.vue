<script setup lang="ts">
import 'vue-sonner/style.css'
import { computed, onErrorCaptured } from 'vue'
import { useRoute } from 'vue-router'
import { AssistantLauncher, AssistantPanel } from '@/modules/assistant'
import { Toaster } from '@/shared/ui/sonner'
import ErrorScreen from './ErrorScreen.vue'
import { failedPath } from './router'
import SiteFooter from './SiteFooter.vue'
import SiteHeader from './SiteHeader.vue'
import MobileNav from './MobileNav.vue'

const ADMIN_KEY = 'admin'
const PAGE_CANNOT_RENDER = /setup function|render function|#runtime-[01]$/
const route = useRoute()
const isPanel = computed(() => Boolean(route.meta.admin))
onErrorCaptured((_error, _component, source) => {
  if (PAGE_CANNOT_RENDER.test(source)) failedPath.value = route.fullPath
})
</script>

<template>
  <main v-if="failedPath"><ErrorScreen :path="failedPath" /></main>
  <template v-else>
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
  </template>
  <Toaster position="top-center" />
</template>
