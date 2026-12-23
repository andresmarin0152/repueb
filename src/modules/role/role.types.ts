import type { IconName } from '@/shared/ui/icons'

export const ROLE = { VISITOR: 'visitante', ADMIN: 'administrador' } as const
export type Role = (typeof ROLE)[keyof typeof ROLE]

export const ROLE_LOOK: Record<Role, { label: string, icon: IconName }> = {
  [ROLE.VISITOR]: { label: 'Visitante', icon: 'user' },
  [ROLE.ADMIN]: { label: 'Admin', icon: 'user-gear' },
}
