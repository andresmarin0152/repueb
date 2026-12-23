import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { useCatalog, type Product } from '@/modules/catalog'
import { catalogAdapter } from '@/modules/catalog/adapters/catalog.adapter'
import { SAMPLE_PRODUCTS } from '@/modules/catalog/adapters/catalog.sample-data'
import CatalogView from '@/modules/catalog/CatalogView.vue'
import HomeView from '@/modules/catalog/HomeView.vue'
import ProductView from '@/modules/catalog/ProductView.vue'
import { inventoryAdapter } from '@/modules/inventory/adapters/inventory.adapter'
import { INVENTORY_ERROR, InventoryError } from '@/modules/inventory/inventory.service'
import { REASON } from '@/modules/inventory/inventory.types'
import { useInventory } from '@/modules/inventory/useInventory'
import { ROUTE } from '@/shared/config/routes'

const SKU = 'AGV-101'
const FAILURE = 'No pudimos cargar los repuestos'
const catalogWith = (stock: number) =>
  structuredClone(SAMPLE_PRODUCTS).map((item) => (item.sku === SKU ? { ...item, stock } : item))
const router = createRouter({
  history: createMemoryHistory(),
  routes: Object.values(ROUTE).map((name) => ({ path: `/${name}/:sku?`, name, component: { template: '<i />' } })),
})
const show = (view: typeof HomeView | typeof ProductView, props = {}) =>
  mount(view, { props, global: { plugins: [router] } })

const loadCatalog = async () => {
  useCatalog().retry()
  await useCatalog()
    .whenLoaded()
    .catch(() => undefined)
  await flushPromises()
}

beforeEach(() => {
  vi.spyOn(inventoryAdapter, 'fetchMovements').mockResolvedValue([])
})
afterEach(() => {
  vi.restoreAllMocks()
})

describe('when the catalog cannot be loaded', () => {
  it.each([
    ['home', HomeView, {}],
    ['catalog', CatalogView, {}],
    ['part', ProductView, { sku: SKU }],
  ])('the %s page explains it and does not blame the part', async (_name, view, props) => {
    vi.spyOn(catalogAdapter, 'fetchProducts').mockRejectedValue(new Error('offline'))
    await loadCatalog()

    const page = show(view as typeof HomeView, props)

    expect(page.text()).toContain(FAILURE)
    expect(page.text()).not.toContain('No encontramos este repuesto')
    page.unmount()
  })

  it('loads the part when the visitor tries again', async () => {
    vi.spyOn(catalogAdapter, 'fetchProducts')
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue(catalogWith(3))
    await loadCatalog()
    const page = show(ProductView, { sku: SKU })

    await page.get('[role=alert] button').trigger('click')
    await flushPromises()

    expect(page.get('h1').text()).toBe('Electroválvula de agua 230 V')
    page.unmount()
  })
})

describe('while the catalog is loading', () => {
  it('keeps the page of the address and does not cancel other navigations', async () => {
    let deliver: (products: Product[]) => void = () => {}
    vi.spyOn(catalogAdapter, 'fetchProducts').mockReturnValue(
      new Promise((resolve) => {
        deliver = resolve
      }),
    )
    const replace = vi.spyOn(router, 'replace')
    useCatalog().products.value = []
    await router.push({ name: ROUTE.CATALOG, query: { pagina: '2' } })
    useCatalog().retry()
    const page = show(CatalogView as typeof HomeView)
    await flushPromises()

    deliver(catalogWith(3))
    await flushPromises()

    expect(replace).not.toHaveBeenCalled()
    expect(page.text()).toContain('Mostrando 11 a 15 de 15')
    page.unmount()
  })

  it('applies the filters and the page that arrive together', async () => {
    vi.spyOn(catalogAdapter, 'fetchProducts').mockResolvedValue(catalogWith(3))
    await loadCatalog()
    await router.push({ name: ROUTE.CATALOG, query: { buscar: 'rodamiento' } })
    const page = show(CatalogView as typeof HomeView)
    await flushPromises()

    await router.push({ name: ROUTE.CATALOG, query: { estado: 'available,low,out', pagina: '2' } })
    await flushPromises()

    expect(useCatalog().page.value).toBe(2)
    page.unmount()
  })

  it('asks again when the assistant needs the catalog after a failure', async () => {
    vi.spyOn(catalogAdapter, 'fetchProducts')
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue(catalogWith(3))
    useCatalog().retry()
    await flushPromises()

    await useCatalog().whenLoaded()

    expect(useCatalog().products.value).toHaveLength(15)
  })
})

describe('when a movement cannot be saved', () => {
  const sellOne = () => useInventory().register({ sku: SKU, reason: REASON.PURCHASE, quantity: 1 })

  it('shows the real stock when somebody else bought the last units', async () => {
    vi.spyOn(catalogAdapter, 'fetchProducts').mockResolvedValueOnce(catalogWith(3)).mockResolvedValue(catalogWith(0))
    vi.spyOn(inventoryAdapter, 'registerMovement').mockRejectedValue(
      new InventoryError(INVENTORY_ERROR.INSUFFICIENT_STOCK),
    )
    await loadCatalog()

    const message = await sellOne()

    expect(message).toContain('solo hay 0')
    expect(useCatalog().findProduct(SKU)?.stock).toBe(0)
  })

  it('adjusts the open purchase to the units that remain', async () => {
    vi.spyOn(catalogAdapter, 'fetchProducts').mockResolvedValueOnce(catalogWith(3)).mockResolvedValue(catalogWith(1))
    vi.spyOn(inventoryAdapter, 'registerMovement').mockRejectedValue(
      new InventoryError(INVENTORY_ERROR.INSUFFICIENT_STOCK),
    )
    await loadCatalog()
    const page = show(ProductView, { sku: SKU })
    await page.get('[aria-label="Cantidad"]').setValue('3')
    await page
      .findAll('button')
      .find((button) => button.text() === 'Comprar')!
      .trigger('click')
    await flushPromises()

    const confirm = [...document.querySelectorAll('button')].find((button) =>
      button.textContent?.includes('Confirmar compra'),
    )!
    confirm.click()
    await flushPromises()
    await nextTick()

    const dialog = document.querySelector('[role=dialog]')!
    expect(dialog.textContent).toContain('Cantidad1 unidad')
    expect(dialog.textContent).toContain('Quedarán disponibles0 unidades')
    page.unmount()
  })

  it('does not download the history in the store', async () => {
    vi.spyOn(catalogAdapter, 'fetchProducts').mockResolvedValue(catalogWith(3))
    await loadCatalog()

    const page = show(ProductView, { sku: SKU })
    await flushPromises()

    expect(inventoryAdapter.fetchMovements).not.toHaveBeenCalled()
    page.unmount()
  })

  it('says the part sold out when nothing remains', async () => {
    vi.spyOn(catalogAdapter, 'fetchProducts').mockResolvedValueOnce(catalogWith(3)).mockResolvedValue(catalogWith(0))
    vi.spyOn(inventoryAdapter, 'registerMovement').mockRejectedValue(
      new InventoryError(INVENTORY_ERROR.INSUFFICIENT_STOCK),
    )
    await loadCatalog()
    const page = show(ProductView, { sku: SKU })
    await page
      .findAll('button')
      .find((button) => button.text() === 'Comprar')!
      .trigger('click')
    await flushPromises()
    const confirm = [...document.querySelectorAll('button')].find((button) =>
      button.textContent?.includes('Confirmar compra'),
    )!

    confirm.click()
    await flushPromises()

    const dialog = document.querySelector('[role=dialog]')!
    expect(dialog.textContent).toContain('Este repuesto se agotó')
    expect(dialog.textContent).not.toContain('Total')
    expect(dialog.textContent).not.toContain('Confirmar compra')
    page.unmount()
  })

  it('does not deny a purchase that could not be confirmed', async () => {
    vi.spyOn(catalogAdapter, 'fetchProducts').mockResolvedValueOnce(catalogWith(1)).mockResolvedValue(catalogWith(0))
    vi.spyOn(inventoryAdapter, 'registerMovement').mockRejectedValue(new TypeError('Failed to fetch'))
    await loadCatalog()
    const page = show(ProductView, { sku: SKU })
    await page
      .findAll('button')
      .find((button) => button.text() === 'Comprar')!
      .trigger('click')
    await flushPromises()

    const confirm = [...document.querySelectorAll('button')].find((button) =>
      button.textContent?.includes('Confirmar compra'),
    )!
    confirm.click()
    await flushPromises()

    const dialog = document.querySelector('[role=dialog]')!
    expect(dialog.textContent).toContain('No quedan unidades disponibles')
    expect(dialog.textContent).not.toContain('no se registró')
    page.unmount()
  })

  it('asks to check the stock before repeating when the connection drops', async () => {
    vi.spyOn(catalogAdapter, 'fetchProducts').mockResolvedValueOnce(catalogWith(3)).mockResolvedValue(catalogWith(2))
    vi.spyOn(inventoryAdapter, 'registerMovement').mockRejectedValue(new TypeError('Failed to fetch'))
    await loadCatalog()

    const message = await sellOne()
    await flushPromises()

    expect(message).toContain('Revise las existencias antes de repetirlo')
    expect(useCatalog().findProduct(SKU)?.stock).toBe(2)
  })
})
