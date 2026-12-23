import { expect, test } from '@playwright/test'
import { given, then, when } from './steps'

test('the switch opens the administrator panel', async ({ page }) => {
  await given('a visitor in the catalog', async () => {
    await page.goto('/catalogo')
  })
  await when('they turn the switch on', async () => {
    await page.getByRole('switch', { name: 'Perfil de administrador' }).click()
  })
  await then('the panel opens', async () => {
    await expect(page).toHaveURL(/\/admin$/)
  })
})

test('the switch returns to the store', async ({ page }) => {
  const profile = page.getByRole('switch', { name: 'Perfil de administrador' })

  await given('an administrator in the panel', async () => {
    await page.goto('/admin')
    await expect(profile).toBeChecked()
  })
  await when('they turn the switch off', async () => {
    await profile.click()
  })
  await then('the catalog opens for a visitor', async () => {
    await expect(page).toHaveURL(/\/catalogo$/)
    await expect(profile).not.toBeChecked()
  })
})

test('an administrator moves through the pages of the inventory', async ({ page }) => {
  const register = page.getByRole('main').getByRole('button', { name: 'Registrar' })

  await given('the first page of the inventory, with 10 parts', async () => {
    await page.goto('/admin/inventario')
    await expect(register).toHaveCount(10)
  })
  await when('the administrator opens page 2', async () => {
    await page.getByRole('button', { name: 'Página 2' }).click()
  })
  await then('the other 5 parts appear from the top of the page', async () => {
    await expect(register).toHaveCount(5)
    await expect(page.getByRole('heading', { name: 'Inventario', level: 1 })).toBeInViewport()
  })
})

test('an administrator restocks a sold out part', async ({ page }) => {
  const row = page.locator('tr, li').filter({ hasText: 'TRA-204', visible: true })
  const dialog = page.getByRole('dialog')
  const save = dialog.getByRole('button', { name: 'Guardar movimiento' })

  await given('the movement form of a sold out part, which allows no exits', async () => {
    await page.goto('/admin/inventario?estado=out')
    await row.getByRole('button', { name: 'Registrar' }).click()
    await expect(dialog.getByRole('alert')).toContainText('solo hay 0')
    await expect(save).toBeDisabled()
  })
  await when('the administrator records an entry of 12 returned units', async () => {
    await dialog.getByRole('tab', { name: 'Entrada' }).click()
    await dialog.getByLabel('Cantidad').fill('12')
    await dialog.getByLabel('Motivo').selectOption('Devolución')
    await save.click()
  })
  await then('the part leaves the sold out list and the history shows the entry', async () => {
    await expect(page.getByText('Movimiento guardado')).toBeVisible()
    await expect(row).toHaveCount(0)
    await page.getByRole('link', { name: 'Historial', exact: true }).filter({ visible: true }).click()
    await expect(page).toHaveURL(/\/admin\/historial$/)
    await expect(page.getByRole('main').getByRole('listitem').first()).toContainText(
      /Rodamiento abierto de bolas.*Devolución.*\+12.*Quedan 12/s,
    )
  })
})

test('the alerts forget a part once it is restocked', async ({ page }) => {
  const row = page.locator('tr, li').filter({ hasText: 'TRA-204', visible: true })
  const dialog = page.getByRole('dialog')

  await given('5 alerts, one of them for a sold out part', async () => {
    await page.goto('/admin/inventario')
    await page.getByRole('button', { name: 'Avisos: 5 repuestos por reponer' }).click()
    await expect(dialog.getByRole('link', { name: /Rodamiento abierto de bolas/ })).toContainText('Agotado')
    await page.keyboard.press('Escape')
  })
  await when('the administrator records 12 units of that part', async () => {
    await row.getByRole('button', { name: 'Registrar' }).click()
    await dialog.getByRole('tab', { name: 'Entrada' }).click()
    await dialog.getByLabel('Cantidad').fill('12')
    await dialog.getByRole('button', { name: 'Guardar movimiento' }).click()
    await expect(page.getByText('Movimiento guardado')).toBeVisible()
  })
  await then('4 alerts remain, without that part', async () => {
    await page.getByRole('button', { name: 'Avisos: 4 repuestos por reponer' }).click()
    await expect(dialog.getByRole('link')).toHaveCount(4)
    await expect(dialog.getByRole('link', { name: /Rodamiento abierto de bolas/ })).toHaveCount(0)
  })
})
