import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ErrorScreen from '@/app/ErrorScreen.vue'

const ORIGIN = 'https://repueb.test'

describe('ErrorScreen', () => {
  it.each(['/catalogo?pagina=2', '//evil.test/x', '/\\evil.test', '\\\\evil.test'])(
    'the link for %s stays on this site',
    (path) => {
      const screen = mount(ErrorScreen, { props: { path } })

      const target = new URL(screen.get('a').attributes('href')!, ORIGIN)

      expect(target.origin).toBe(ORIGIN)
    },
  )
})
