import { ref } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/modules/catalog/HomeView.vue'
import CatalogView from '@/modules/catalog/CatalogView.vue'
import ProductView from '@/modules/catalog/ProductView.vue'
import { ROLE, useRole } from '@/modules/role'
import { ROUTE } from '@/shared/config/routes'
import { setPageTitle } from '@/shared/lib/title'
import NotFoundView from './NotFoundView.vue'

declare module 'vue-router' {
  interface RouteMeta {
    admin?: boolean
    title?: string
  }
}

const PAGE_LEAVE_MS = 130

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: (to, from, saved) =>
    to.path === from.path
      ? (saved ?? false)
      : new Promise((resolve) => setTimeout(() => resolve(saved ?? { top: 0 }), PAGE_LEAVE_MS)),
  routes: [
    { path: '/', name: ROUTE.HOME, component: HomeView },
    { path: '/catalogo', name: ROUTE.CATALOG, component: CatalogView, meta: { title: 'Catálogo' } },
    { path: '/repuesto/:sku', name: ROUTE.PRODUCT, props: true, component: ProductView, meta: { title: 'Repuesto' } },
    {
      path: '/admin',
      component: () => import('./AdminLayout.vue'),
      meta: { admin: true },
      beforeEnter: () => {
        useRole().role.value = ROLE.ADMIN
      },
      children: [
        {
          path: '',
          name: ROUTE.DASHBOARD,
          component: () => import('@/modules/inventory/DashboardView.vue'),
          meta: { title: 'Resumen' },
        },
        {
          path: 'inventario',
          name: ROUTE.INVENTORY,
          component: () => import('@/modules/inventory/InventoryView.vue'),
          meta: { title: 'Inventario' },
        },
        {
          path: 'historial',
          name: ROUTE.HISTORY,
          component: () => import('@/modules/inventory/HistoryView.vue'),
          meta: { title: 'Historial' },
        },
      ],
    },
    {
      path: '/creditos',
      name: ROUTE.CREDITS,
      component: () => import('@/modules/credits/CreditsView.vue'),
      meta: { title: 'Créditos' },
    },
    { path: '/:pathMatch(.*)*', component: NotFoundView, meta: { title: 'Página no encontrada' } },
  ],
})

export const failedPath = ref('')
router.onError((_error, to) => {
  failedPath.value = to.fullPath
})
router.afterEach((to) => {
  failedPath.value = ''
  setPageTitle(to.meta.title)
})
