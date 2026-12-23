import { AssistantError } from './error.js'
import { sendWithRetries } from './retry.js'

const VIEW = 'product_catalog'
const COLUMNS = 'sku,name,category,description,price_cop,stock,min_stock,machines,specifications,symptoms'

export interface CatalogProduct {
  sku: string
  name: string
  category: string
  description: string
  price_cop: number
  stock: number
  min_stock: number
  machines: { type: string; capacity_kg: number }[]
  specifications: { name: string; value: string }[]
  symptoms: string[]
}

export const createCatalog =
  (url: string, key: string) =>
  async (signal: AbortSignal): Promise<CatalogProduct[]> => {
    const response = await sendWithRetries(
      () => fetch(`${url}/rest/v1/${VIEW}?select=${COLUMNS}&order=sku`, { headers: { apikey: key }, signal }),
      signal,
    )
    if (!response.ok) throw new AssistantError(`Catalog request failed with status ${response.status}`)
    return (await response.json()) as CatalogProduct[]
  }
