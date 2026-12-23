import type { IconName } from '@/shared/ui/icons'

export const CATEGORY = {
  WATER: 'agua-vapor',
  DRIVE: 'transmision',
  CONTROL: 'control',
  SEALS: 'sellos',
  DRYING: 'secado',
} as const
export type CategoryId = (typeof CATEGORY)[keyof typeof CATEGORY]

export const EQUIPMENT = {
  WASHER_20: 'lavadora-20',
  WASHER_35: 'lavadora-35',
  WASHER_60: 'lavadora-60',
  DRYER_30: 'secadora-30',
  DRYER_50: 'secadora-50',
} as const
export type EquipmentId = (typeof EQUIPMENT)[keyof typeof EQUIPMENT]

export const STOCK_STATUS = { AVAILABLE: 'available', LOW: 'low', OUT: 'out' } as const
export type StockStatus = (typeof STOCK_STATUS)[keyof typeof STOCK_STATUS]

export const SORT = {
  NAME: 'name',
  PRICE_ASC: 'price-asc',
  PRICE_DESC: 'price-desc',
  STOCK_DESC: 'stock-desc',
} as const
export type SortId = (typeof SORT)[keyof typeof SORT]

export interface Category {
  id: CategoryId
  name: string
  hint: string
  icon: IconName
  photo: string
}
export interface Product {
  sku: string
  name: string
  category: CategoryId
  photo: string
  price: number
  stock: number
  minStock: number
  equipment: EquipmentId[]
  description: string
  specs: [label: string, value: string][]
  symptoms: string[]
}
export interface ProductFilters {
  query: string
  categories: CategoryId[]
  equipment: EquipmentId[]
  statuses: StockStatus[]
  price: [min: number, max: number]
  sort: SortId
}

export const PRICE_LIMIT = { MIN: 0, MAX: 2_000_000, STEP: 50_000 } as const
export const STATUS_LABEL: Record<StockStatus, string> = { available: 'Disponible', low: 'Stock bajo', out: 'Agotado' }
export const SORT_LABEL: Record<SortId, string> = {
  name: 'Nombre',
  'price-asc': 'Menor precio',
  'price-desc': 'Mayor precio',
  'stock-desc': 'Más existencias',
}
export const EQUIPMENT_LABEL: Record<EquipmentId, string> = {
  'lavadora-20': 'Lavadora 20 kg',
  'lavadora-35': 'Lavadora 35 kg',
  'lavadora-60': 'Lavadora 60 kg',
  'secadora-30': 'Secadora 30 kg',
  'secadora-50': 'Secadora 50 kg',
}
export const WASHERS: EquipmentId[] = [EQUIPMENT.WASHER_20, EQUIPMENT.WASHER_35, EQUIPMENT.WASHER_60]
export const DRYERS: EquipmentId[] = [EQUIPMENT.DRYER_30, EQUIPMENT.DRYER_50]

export const CATEGORIES: Category[] = [
  { id: CATEGORY.WATER, name: 'Agua y vapor', hint: 'Bombas, válvulas y filtros', icon: 'droplet', photo: 'bomba' },
  { id: CATEGORY.DRIVE, name: 'Transmisión', hint: 'Motores y rodamientos', icon: 'gears', photo: 'rodamiento-6206' },
  { id: CATEGORY.CONTROL, name: 'Control eléctrico', hint: 'Tarjetas y sensores', icon: 'microchip', photo: 'tarjeta' },
  { id: CATEGORY.SEALS, name: 'Sellos', hint: 'Retenes y anillos', icon: 'ring', photo: 'reten' },
  { id: CATEGORY.DRYING, name: 'Secado', hint: 'Filtros y condensadores', icon: 'fan', photo: 'condensador' },
]
