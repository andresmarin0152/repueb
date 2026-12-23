import { ROUTE } from '@/shared/config/routes'
import type { IconName } from '@/shared/ui/icons'

export interface NavLink {
  name: string
  label: string
  icon: IconName
}

export const STORE_LINKS: NavLink[] = [
  { name: ROUTE.HOME, label: 'Inicio', icon: 'house' },
  { name: ROUTE.CATALOG, label: 'Catálogo', icon: 'grid' },
]
export const ADMIN_LINKS: NavLink[] = [
  { name: ROUTE.DASHBOARD, label: 'Resumen', icon: 'chart' },
  { name: ROUTE.INVENTORY, label: 'Inventario', icon: 'warehouse' },
  { name: ROUTE.HISTORY, label: 'Historial', icon: 'history' },
]
