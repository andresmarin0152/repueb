import { computed, nextTick, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ROUTE } from '@/shared/config/routes'
import { filtersToQuery, queryToFilters, queryToPage } from './catalog.query'
import { useCatalog } from './useCatalog'

export const useCatalogUrl = () => {
  const { filters, page, loading, applyFilters } = useCatalog()
  const route = useRoute()
  const router = useRouter()
  const current = computed(() => filtersToQuery(filters, page.value))
  const isSame = (query: object) => JSON.stringify(query) === JSON.stringify(current.value)

  let reading = false

  const writeUrl = () => {
    if (loading.value || reading) return
    if (route.name === ROUTE.CATALOG && !isSame(route.query)) router.replace({ query: current.value })
  }
  const readUrl = async () => {
    if (route.name !== ROUTE.CATALOG || isSame(route.query)) return
    if (!Object.keys(route.query).length) return writeUrl()
    const requestedPage = queryToPage(route.query)
    reading = true
    applyFilters(queryToFilters(route.query))
    await nextTick()
    page.value = requestedPage
    reading = false
    writeUrl()
  }

  readUrl()
  watch(() => route.query, readUrl)
  watch([current, loading], writeUrl, { flush: 'post' })
}
