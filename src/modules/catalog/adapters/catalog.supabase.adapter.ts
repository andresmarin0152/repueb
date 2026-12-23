import { supabase, timeLimit } from '@/shared/lib/supabase'
import type { CatalogAdapter } from './catalog.adapter'
import { toProduct, type ProductRow } from './catalog.mapper'

const VIEW = 'product_catalog'

export const supabaseCatalogAdapter: CatalogAdapter = {
  fetchProducts: async () => {
    const { data, error } = await (
      await supabase()
    )
      .from(VIEW)
      .select()
      .order('sku')
      .abortSignal(timeLimit())
      .overrideTypes<ProductRow[], { merge: false }>()
    if (error) throw error
    return data.map(toProduct)
  },
}
