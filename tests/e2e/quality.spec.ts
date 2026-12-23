import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { given, then, when } from './steps'

const PAGES = ['/', '/catalogo', '/repuesto/AGV-102', '/admin', '/admin/inventario', '/admin/historial']
const NARROWEST_PHONE = { width: 320, height: 700 }
const WCAG_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']

test('a page that cannot be downloaded offers to load it again', async ({ page }) => {
  const chunk = '**/assets/InventoryView*'

  await given('the panel, with a connection that fails for the inventory page', async () => {
    await page.goto('/admin')
    await page.route(chunk, (route) => route.abort())
  })
  await when('the administrator opens the inventory', async () => {
    await page.getByRole('link', { name: 'Inventario', exact: true }).filter({ visible: true }).click()
  })
  await then('an explanation appears and loading again opens it', async () => {
    await expect(page.getByRole('alert')).toContainText('No pudimos abrir esta página')
    await page.unroute(chunk)
    await page.getByRole('link', { name: 'Volver a cargar' }).click()
    await expect(page.getByRole('heading', { name: 'Inventario', level: 1 })).toBeVisible()
  })
})

test('going back leaves the error screen', async ({ page }) => {
  await given('a page that could not be downloaded', async () => {
    await page.goto('/admin')
    await page.getByRole('link', { name: 'Historial', exact: true }).filter({ visible: true }).click()
    await expect(page).toHaveURL(/historial$/)
    await page.route('**/assets/InventoryView*', (route) => route.abort())
    await page.getByRole('link', { name: 'Inventario', exact: true }).filter({ visible: true }).click()
    await expect(page.getByRole('alert')).toContainText('No pudimos abrir esta página')
  })
  await when('the administrator goes back', async () => {
    await page.goBack()
  })
  await then('the previous page appears', async () => {
    await expect(page.getByRole('heading', { name: 'Resumen', level: 1 })).toBeVisible()
  })
})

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
      const { violations } = await new AxeBuilder({ page })
        .withTags(WCAG_AA)
        .options({ rules: { 'heading-order': { enabled: true } } })
        .analyze()
      expect(violations.map((item) => `${item.id}: ${item.nodes.map((node) => node.target).join(' | ')}`)).toEqual([])
    })
    await then('the browser logged no errors', async () => {
      expect(errors).toEqual([])
    })
  })
}
