import { describe, expect, it } from 'vitest'
import { CATEGORY, EQUIPMENT, SORT, STOCK_STATUS, type ProductFilters } from '@/modules/catalog'
import { filtersToQuery, queryToFilters, queryToPage } from '@/modules/catalog/catalog.query'
import { emptyFilters } from '@/modules/catalog/catalog.service'

describe('filters in the address', () => {
  it('recovers the same filters and page', () => {
    const filters: ProductFilters = {
      query: 'filtro',
      categories: [CATEGORY.WATER, CATEGORY.DRYING],
      equipment: [EQUIPMENT.WASHER_20],
      statuses: [STOCK_STATUS.LOW],
      price: [50_000, 400_000],
      sort: SORT.PRICE_ASC,
    }

    const query = filtersToQuery(filters, 2)

    expect(queryToFilters(query)).toEqual(filters)
    expect(queryToPage(query)).toBe(2)
  })

  it('stays clean without filters', () => {
    const query = filtersToQuery(emptyFilters(), 1)

    expect(query).toEqual({})
  })

  it('ignores values that do not exist', () => {
    const query = { categoria: 'inventada', estado: 'x,low', precio: '900,1', orden: 'raro', pagina: '-3' }

    const filters = queryToFilters(query)

    expect(filters).toEqual({ ...emptyFilters(), statuses: [STOCK_STATUS.LOW] })
    expect(queryToPage(query)).toBe(1)
  })
})
