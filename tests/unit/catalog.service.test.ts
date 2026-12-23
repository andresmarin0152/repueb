import { describe, expect, it } from 'vitest'
import { CATEGORY, EQUIPMENT, SORT, STOCK_STATUS, type ProductFilters } from '@/modules/catalog'
import { SAMPLE_PRODUCTS } from '@/modules/catalog/adapters/catalog.sample-data'
import {
  emptyFilters,
  filterProducts,
  matchesQuery,
  relatedProducts,
  stockStatus,
} from '@/modules/catalog/catalog.service'

const filtersWith = (changes: Partial<ProductFilters>): ProductFilters => ({ ...emptyFilters(), ...changes })
const filteredSkus = (filters: ProductFilters) => filterProducts(SAMPLE_PRODUCTS, filters).map((item) => item.sku)
const findBearing = () => SAMPLE_PRODUCTS.find((item) => item.sku === 'TRA-202')!

describe('price filter', () => {
  it('shows parts above the top of the slider while it is not limited', () => {
    const expensive = { ...findBearing(), price: 5_000_000 }

    const found = filterProducts([expensive], emptyFilters())

    expect(found).toEqual([expensive])
  })
})

describe('stockStatus', () => {
  it.each([
    [0, STOCK_STATUS.OUT],
    [1, STOCK_STATUS.LOW],
    [5, STOCK_STATUS.LOW],
    [6, STOCK_STATUS.AVAILABLE],
  ])('with %i units and a minimum of 5 is %s', (stock, expected) => {
    const product = { stock, minStock: 5 }

    const status = stockStatus(product)

    expect(status).toBe(expected)
  })
})

describe('matchesQuery', () => {
  it.each(['rodamiento', 'RODAMIENTO', 'tra-202', 'lavadora 20', ''])('finds the bearing with "%s"', (query) => {
    const bearing = findBearing()

    const matches = matchesQuery(bearing, query)

    expect(matches).toBe(true)
  })

  it('needs every word to match', () => {
    const bearing = findBearing()

    const matches = matchesQuery(bearing, 'rodamiento secadora')

    expect(matches).toBe(false)
  })
})

describe('filterProducts', () => {
  it('returns the 15 products without filters', () => {
    const filters = emptyFilters()

    const skus = filteredSkus(filters)

    expect(skus).toHaveLength(15)
  })

  it.each<[string, Partial<ProductFilters>, string[]]>([
    ['ignores accents', { query: 'reten' }, ['SEL-401']],
    [
      'adds up the options of one filter',
      { categories: [CATEGORY.SEALS, CATEGORY.DRYING] },
      ['SEC-501', 'SEC-502', 'SEL-401', 'SEL-402'],
    ],
    [
      'crosses different filters',
      { categories: [CATEGORY.SEALS, CATEGORY.DRYING], equipment: [EQUIPMENT.DRYER_50] },
      ['SEC-501', 'SEL-402'],
    ],
    ['filters by stock status', { statuses: [STOCK_STATUS.OUT] }, ['SEC-502', 'TRA-204']],
    ['filters by price range', { price: [0, 41_000] }, ['SEL-401', 'TRA-204']],
  ])('%s', (_case, changes, expected) => {
    const filters = filtersWith(changes)

    const skus = filteredSkus(filters)

    expect(skus.sort()).toEqual(expected)
  })

  it.each([
    [SORT.PRICE_ASC, 'SEL-401'],
    [SORT.PRICE_DESC, 'TRA-201'],
  ])('sorted by %s starts with %s', (sort, expected) => {
    const filters = filtersWith({ sort })

    const [first] = filteredSkus(filters)

    expect(first).toBe(expected)
  })
})

describe('relatedProducts', () => {
  it('leaves out the current product and starts with its category', () => {
    const bearing = findBearing()

    const related = relatedProducts(SAMPLE_PRODUCTS, bearing, 4)

    expect(related).toHaveLength(4)
    expect(related).not.toContain(bearing)
    expect(related[0]?.category).toBe(bearing.category)
  })
})
