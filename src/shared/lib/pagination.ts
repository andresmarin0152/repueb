import { computed, ref, watch, type Ref, type WatchSource } from 'vue'

export const PAGE_SIZE = 10

export const usePagination = <T>(items: Ref<T[]>, restartOn: WatchSource | object) => {
  const requested = ref(1)
  const lastPage = computed(() => Math.max(1, Math.ceil(items.value.length / PAGE_SIZE)))
  const page = computed({
    get: () => Math.min(requested.value, lastPage.value),
    set: (next) => {
      requested.value = next
    },
  })
  const pageItems = computed(() => items.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))
  watch(
    restartOn,
    () => {
      requested.value = 1
    },
    { deep: true },
  )
  return { page, pageItems }
}
