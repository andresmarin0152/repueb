import type { CategoryId, EquipmentId, Product } from '../catalog.types'

type MachineType = 'washer' | 'dryer'

export interface ProductRow {
  sku: string
  name: string
  category: CategoryId
  photo_key: string
  price_cop: number
  stock: number
  min_stock: number
  description: string
  machines: { type: MachineType; capacity_kg: number }[]
  specifications: { name: string; value: string }[]
  symptoms: string[]
}

const MACHINE_NAME = { washer: 'lavadora', dryer: 'secadora' } as const satisfies Record<MachineType, string>

const toEquipmentId = ({ type, capacity_kg }: ProductRow['machines'][number]) =>
  `${MACHINE_NAME[type]}-${capacity_kg}` as EquipmentId

export const toProduct = (row: ProductRow): Product => ({
  sku: row.sku,
  name: row.name,
  category: row.category,
  photo: row.photo_key,
  price: row.price_cop,
  stock: row.stock,
  minStock: row.min_stock,
  description: row.description,
  equipment: row.machines.map(toEquipmentId),
  specs: row.specifications.map(({ name, value }) => [name, value]),
  symptoms: row.symptoms,
})
