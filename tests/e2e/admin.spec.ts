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
