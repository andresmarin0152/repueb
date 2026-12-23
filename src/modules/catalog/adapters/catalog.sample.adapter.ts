import type { CatalogAdapter } from './catalog.adapter'
import { SAMPLE_PRODUCTS } from './catalog.sample-data'

const LATENCY_MS = 900

export const sampleCatalogAdapter: CatalogAdapter = {
  fetchProducts: async () => {
    await new Promise((resolve) => setTimeout(resolve, LATENCY_MS))
    return structuredClone(SAMPLE_PRODUCTS)
  },
}
