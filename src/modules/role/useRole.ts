import { useLocalStorage } from '@vueuse/core'
import { computed } from 'vue'
import { ROLE, type Role } from './role.types'

const STORAGE_KEY = 'repueb-role'

const role = useLocalStorage<Role>(STORAGE_KEY, ROLE.VISITOR)
const isAdmin = computed(() => role.value === ROLE.ADMIN)

export const useRole = () => ({ role, isAdmin })
