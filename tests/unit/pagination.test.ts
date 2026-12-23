import { describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'
import { usePagination } from '@/shared/lib/pagination'

const numbers = (length: number) => Array.from({ length }, (_, index) => index + 1)

const paginate = (length: number) => {
  const items = ref(numbers(length))
  const query = ref('')
  return { items, query, ...usePagination(items, query) }
}

describe('usePagination', () => {
  it('shows at most 10 items', () => {
    const { pageItems } = paginate(15)

    const shown = pageItems.value

    expect(shown).toEqual(numbers(10))
  })

  it('leaves the rest for the next page', () => {
    const { page, pageItems } = paginate(15)

    page.value = 2

    expect(pageItems.value).toEqual([11, 12, 13, 14, 15])
  })

  it('returns to the first page when the search changes', async () => {
    const { page, query } = paginate(15)
    page.value = 2

    query.value = 'filtro'
    await nextTick()

    expect(page.value).toBe(1)
  })

  it('stays on the page when an item changes', async () => {
    const { items, page } = paginate(15)
    page.value = 2

    items.value = [...items.value]
    await nextTick()

    expect(page.value).toBe(2)
  })

  it('moves to the last page when its page disappears', () => {
    const { items, page, pageItems } = paginate(15)
    page.value = 2

    items.value = numbers(8)

    expect(page.value).toBe(1)
    expect(pageItems.value).toHaveLength(8)
  })
})
