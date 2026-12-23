import { describe, expect, it } from 'vitest'
import { createCatalog } from '../../api/_assistant/catalog'
import { runTool, TOOL } from '../../api/_assistant/tools'

const { VITE_SUPABASE_URL: url = '', VITE_SUPABASE_PUBLISHABLE_KEY: key = '' } = import.meta.env

describe('assistant tools with the real catalog', () => {
  it('find a part with its price and stock', async () => {
    const products = await createCatalog(url, key)(AbortSignal.timeout(5000))

    const { result } = runTool(TOOL.DETAIL, { sku: 'TRA-202' }, products)

    expect(products).toHaveLength(15)
    expect(result.products).toEqual([
      expect.objectContaining({ sku: 'TRA-202', name: 'Rodamiento 6206', price_cop: expect.any(Number), stock: 34 }),
    ])
  })
})
