import { normalize } from '@/shared/lib/format'
import {
  EQUIPMENT_LABEL,
  PRICE_LIMIT,
  SORT,
  STOCK_STATUS,
  type Product,
  type ProductFilters,
  type SortId,
  type StockStatus,
} from './catalog.types'

type Stocked = Pick<Product, 'stock' | 'minStock'>

export const stockStatus = ({ stock, minStock }: Stocked): StockStatus =>
  stock === 0 ? STOCK_STATUS.OUT : stock <= minStock ? STOCK_STATUS.LOW : STOCK_STATUS.AVAILABLE

export const emptyFilters = (): ProductFilters => ({
  query: '',
  categories: [],
  equipment: [],
  statuses: [],
  price: [PRICE_LIMIT.MIN, PRICE_LIMIT.MAX],
  sort: SORT.NAME,
})

const SORTERS: Record<SortId, (a: Product, b: Product) => number> = {
  [SORT.NAME]: (a, b) => a.name.localeCompare(b.name, 'es'),
  [SORT.PRICE_ASC]: (a, b) => a.price - b.price,
  [SORT.PRICE_DESC]: (a, b) => b.price - a.price,
  [SORT.STOCK_DESC]: (a, b) => b.stock - a.stock,
}

export const matchesQuery = (product: Product, query: string) => {
  const text = normalize(
    [product.name, product.sku, product.description, ...product.equipment.map((id) => EQUIPMENT_LABEL[id])].join(' '),
  )
  return normalize(query)
    .split(/\s+/)
    .every((word) => text.includes(word))
}

const allows = <T>(selected: T[], ...values: T[]) =>
  !selected.length || values.some((value) => selected.includes(value))

export const filterProducts = (products: Product[], filters: ProductFilters) =>
  products
    .filter(
      (product) =>
        matchesQuery(product, filters.query) &&
        allows(filters.categories, product.category) &&
        allows(filters.equipment, ...product.equipment) &&
        allows(filters.statuses, stockStatus(product)) &&
        product.price >= filters.price[0] &&
        (filters.price[1] === PRICE_LIMIT.MAX || product.price <= filters.price[1]),
    )
    .sort(SORTERS[filters.sort])

export const relatedProducts = (products: Product[], current: Product, limit: number) =>
  products
    .filter((item) => item.sku !== current.sku && item.equipment.some((id) => current.equipment.includes(id)))
    .sort((a, b) => Number(b.category === current.category) - Number(a.category === current.category))
    .slice(0, limit)
