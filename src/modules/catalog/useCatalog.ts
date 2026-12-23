import { computed, reactive, ref } from 'vue'
import { usePagination } from '@/shared/lib/pagination'
import { catalogAdapter } from './adapters/catalog.adapter'
import { emptyFilters, filterProducts } from './catalog.service'
import { PRICE_LIMIT, type Product, type ProductFilters } from './catalog.types'

const products = ref<Product[]>([])
const loading = ref(true)
const failed = ref(false)
const filters = reactive<ProductFilters>(emptyFilters())
let request: Promise<void> | undefined

const load = async () => {
  loading.value = true
  failed.value = false
  try {
    products.value = await catalogAdapter.fetchProducts()
  } catch {
    failed.value = true
  } finally {
    loading.value = false
  }
}

const refreshStock = async () => {
  for (const { sku, stock } of await catalogAdapter.fetchProducts()) {
    const product = findProduct(sku)
    if (product) product.stock = stock
  }
}

const results = computed(() => filterProducts(products.value, filters))
const { page, pageItems } = usePagination(results, filters)
const priceChanged = computed(() => filters.price[0] > PRICE_LIMIT.MIN || filters.price[1] < PRICE_LIMIT.MAX)
const activeCount = computed(
  () =>
    filters.categories.length +
    filters.equipment.length +
    filters.statuses.length +
    Number(priceChanged.value) +
    Number(Boolean(filters.query)),
)
const applyFilters = (next: Partial<ProductFilters> = {}) => Object.assign(filters, emptyFilters(), next)
const findProduct = (sku: string) => products.value.find((product) => product.sku === sku)

export const useCatalog = () => {
  request ??= load()
  const retry = () => {
    request = load()
  }
  const whenLoaded = async () => {
    if (failed.value) retry()
    await request
    if (failed.value) throw new Error('The catalog could not be loaded')
  }
  return {
    products,
    loading,
    failed,
    whenLoaded,
    filters,
    results,
    page,
    pageItems,
    activeCount,
    priceChanged,
    applyFilters,
    findProduct,
    refreshStock,
    retry,
  }
}
