import type { LocationQuery } from 'vue-router'
import { emptyFilters } from './catalog.service'
import { CATEGORY, EQUIPMENT, PRICE_LIMIT, SORT, STOCK_STATUS, type ProductFilters } from './catalog.types'

const KEY = {
  QUERY: 'buscar',
  CATEGORIES: 'categoria',
  EQUIPMENT: 'equipo',
  STATUSES: 'estado',
  PRICE: 'precio',
  SORT: 'orden',
  PAGE: 'pagina',
} as const
const SEPARATOR = ','

const read = (query: LocationQuery, key: string) => {
  const value = query[key]
  return typeof value === 'string' ? value : ''
}
const known = <T extends string>(text: string, options: Record<string, T>) =>
  Object.values(options).filter((option) => text.split(SEPARATOR).includes(option))

const readPrice = (text: string): ProductFilters['price'] => {
  const [min = Number.NaN, max = Number.NaN] = text.split(SEPARATOR).map(Number)
  return min >= PRICE_LIMIT.MIN && min <= max && max <= PRICE_LIMIT.MAX ? [min, max] : emptyFilters().price
}

export const filtersToQuery = (filters: ProductFilters, page: number): Record<string, string> => {
  const initial = emptyFilters()
  const price = filters.price.join(SEPARATOR)
  const values: [key: string, value: string][] = [
    [KEY.QUERY, filters.query],
    [KEY.CATEGORIES, filters.categories.join(SEPARATOR)],
    [KEY.EQUIPMENT, filters.equipment.join(SEPARATOR)],
    [KEY.STATUSES, filters.statuses.join(SEPARATOR)],
    [KEY.PRICE, price === initial.price.join(SEPARATOR) ? '' : price],
    [KEY.SORT, filters.sort === initial.sort ? '' : filters.sort],
    [KEY.PAGE, page > 1 ? String(page) : ''],
  ]
  return Object.fromEntries(values.filter(([, value]) => value))
}

export const queryToFilters = (query: LocationQuery): ProductFilters => ({
  query: read(query, KEY.QUERY),
  categories: known(read(query, KEY.CATEGORIES), CATEGORY),
  equipment: known(read(query, KEY.EQUIPMENT), EQUIPMENT),
  statuses: known(read(query, KEY.STATUSES), STOCK_STATUS),
  price: readPrice(read(query, KEY.PRICE)),
  sort: known(read(query, KEY.SORT), SORT)[0] ?? emptyFilters().sort,
})

export const queryToPage = (query: LocationQuery) => Math.max(1, Math.trunc(Number(read(query, KEY.PAGE))) || 1)
