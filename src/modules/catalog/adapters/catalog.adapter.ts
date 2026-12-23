import { pickAdapter } from '@/shared/config/data-source'
import type { Product } from '../catalog.types'
import { sampleCatalogAdapter } from './catalog.sample.adapter'
import { supabaseCatalogAdapter } from './catalog.supabase.adapter'

export interface CatalogAdapter {
  fetchProducts: () => Promise<Product[]>
}

export const catalogAdapter = pickAdapter<CatalogAdapter>({
  sample: sampleCatalogAdapter,
  supabase: supabaseCatalogAdapter,
})
