import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/modules/catalog/HomeView.vue'
import CatalogView from '@/modules/catalog/CatalogView.vue'
import ProductView from '@/modules/catalog/ProductView.vue'
import { ROLE, useRole } from '@/modules/role'
import { ROUTE } from '@/shared/config/routes'

declare module 'vue-router' {
  interface RouteMeta {
    admin?: boolean
  }
}

const PAGE_LEAVE_MS = 130

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: (_to, _from, saved) =>
    new Promise((resolve) => setTimeout(() => resolve(saved ?? { top: 0 }), PAGE_LEAVE_MS)),
  routes: [
    { path: '/', name: ROUTE.HOME, component: HomeView },
    { path: '/catalogo', name: ROUTE.CATALOG, component: CatalogView },
    { path: '/repuesto/:sku', name: ROUTE.PRODUCT, props: true, component: ProductView },
    {
      path: '/admin',
      component: () => import('./AdminLayout.vue'),
      meta: { admin: true },
      beforeEnter: () => {
        useRole().role.value = ROLE.ADMIN
      },
      children: [
        { path: '', name: ROUTE.DASHBOARD, component: () => import('@/modules/inventory/DashboardView.vue') },
        { path: 'inventario', name: ROUTE.INVENTORY, component: () => import('@/modules/inventory/InventoryView.vue') },
        { path: 'historial', name: ROUTE.HISTORY, component: () => import('@/modules/inventory/HistoryView.vue') },
      ],
    },
    { path: '/creditos', name: ROUTE.CREDITS, component: () => import('@/modules/credits/CreditsView.vue') },
    { path: '/:pathMatch(.*)*', redirect: { name: ROUTE.HOME } },
  ],
})
