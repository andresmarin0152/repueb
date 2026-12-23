import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { useCatalog } from '@/modules/catalog'
import { SAMPLE_PRODUCTS } from '@/modules/catalog/adapters/catalog.sample-data'
import MovementDialog from '@/modules/inventory/components/MovementDialog.vue'
import { useInventory } from '@/modules/inventory/useInventory'

const SKU = 'AGV-101'
let wrapper: VueWrapper

const find = <T extends Element>(selector: string) => document.querySelector<T>(selector)!

const openDialog = async () => {
  const product = structuredClone(SAMPLE_PRODUCTS.find((item) => item.sku === SKU)!)
  useCatalog().products.value = [product]
  wrapper = mount(MovementDialog, { props: { product, open: false }, attachTo: document.body })
  await wrapper.setProps({ open: true })
  await flushPromises()
}
const typeQuantity = async (value: string) => {
  const input = find<HTMLInputElement>('#cantidad')
  input.value = value
  input.dispatchEvent(new Event('input'))
  await flushPromises()
}
const submit = async () => {
  find('form').dispatchEvent(new Event('submit'))
  await flushPromises()
}

describe('MovementDialog', () => {
  afterEach(() => {
    wrapper.unmount()
    document.body.innerHTML = ''
  })

  it('blocks an exit larger than the stock and explains why', async () => {
    await openDialog()

    await typeQuantity('9')

    expect(find('[role=alert]').textContent).toContain('solo hay 3')
    expect(find<HTMLButtonElement>('[type=submit]').disabled).toBe(true)
  })

  it('saves a valid exit, lowers the stock and closes', async () => {
    await openDialog()
    await typeQuantity('2')

    await submit()

    expect(useCatalog().findProduct(SKU)?.stock).toBe(1)
    expect(useInventory().movements.value[0]).toMatchObject({ sku: SKU, delta: -2, stockAfter: 1 })
    expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])
  })
})
