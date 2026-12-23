import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { given, then, when } from './steps'

const PAGES = ['/', '/catalogo', '/repuesto/AGV-102', '/admin', '/admin/inventario', '/admin/historial']
const NARROWEST_PHONE = { width: 320, height: 700 }
const WCAG_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']

for (const path of PAGES) {
  test(`${path} is accessible, fits the screen and logs no errors`, async ({ page, isMobile }) => {
    const errors: string[] = []

    await given('a screen that records every browser error', async () => {
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text())
      })
      page.on('pageerror', (error) => errors.push(error.message))
      if (isMobile) await page.setViewportSize(NARROWEST_PHONE)
    })
    await when('the page finishes loading', async () => {
      await page.goto(`${path}`)
      await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible()
      await expect(page.getByRole('status', { name: /Cargando/ })).toHaveCount(0)
    })
    await then('nothing overflows sideways', async () => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    })
    await then('it meets WCAG 2.1 AA automated checks', async () => {
      const { violations } = await new AxeBuilder({ page }).withTags(WCAG_AA).analyze()
      expect(violations.map((item) => `${item.id}: ${item.nodes.map((node) => node.target).join(' | ')}`)).toEqual([])
    })
    await then('the browser logged no errors', async () => {
      expect(errors).toEqual([])
    })
  })
}
