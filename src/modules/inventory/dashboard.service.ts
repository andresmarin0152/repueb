import { CATEGORIES, STOCK_STATUS, stockStatus, type Product } from '@/modules/catalog'
import { movementType } from './inventory.service'
import { MOVEMENT, type Movement, type MovementType } from './inventory.types'

export interface DayFlow {
  date: Date
  in: number
  out: number
}

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)
const lastDays = (count: number) =>
  Array.from({ length: count }, (_, i) => {
    const day = new Date()
    day.setHours(0, 0, 0, 0)
    day.setDate(day.getDate() - (count - 1 - i))
    return day
  })
const unitsOf = (movements: Movement[], type: MovementType) =>
  sum(movements.filter((item) => movementType(item) === type).map((item) => Math.abs(item.delta)))

export const dailyFlow = (movements: Movement[], days: number): DayFlow[] =>
  lastDays(days).map((date) => {
    const today = movements.filter((item) => new Date(item.createdAt).toDateString() === date.toDateString())
    return { date, in: unitsOf(today, MOVEMENT.IN), out: unitsOf(today, MOVEMENT.OUT) }
  })

export const stockValue = (products: Product[]) => sum(products.map((item) => item.price * item.stock))

export const valueByCategory = (products: Product[]) =>
  CATEGORIES.map((category) => ({
    ...category,
    value: stockValue(products.filter((item) => item.category === category.id)),
  })).sort((a, b) => b.value - a.value)

export const countStatus = (products: Product[]) =>
  Object.values(STOCK_STATUS).map((status) => ({
    status,
    count: products.filter((item) => stockStatus(item) === status).length,
  }))

const coverage = (product: Product) => product.stock / product.minStock
export const byUrgency = (products: Product[]) => [...products].sort((a, b) => coverage(a) - coverage(b))
export const toRestock = (products: Product[]) =>
  byUrgency(products.filter((item) => stockStatus(item) !== STOCK_STATUS.AVAILABLE))

const STEPS = [1, 2, 5]
export const niceMax = (value: number) => {
  for (let scale = 2; ; scale *= 10) for (const step of STEPS) if (step * scale >= value) return step * scale
}
