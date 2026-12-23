import { expect, test } from '@playwright/test'
import { given, then, when } from './steps'

const WHITE = 'rgb(255, 255, 255)'

test('a visitor searches the catalog', async ({ page }) => {
  const results = page.getByRole('main')

  await given('the catalog with its 15 parts', async () => {
    await page.goto('/catalogo')
    await expect(page.getByText('15 repuestos')).toBeVisible()
  })
  await when('the visitor searches for a bearing', async () => {
    const search = page.getByRole('searchbox', { name: 'Buscar repuestos' })
    await search.fill('rodamiento')
    await search.press('Enter')
  })
  await then('only bearings are listed', async () => {
    await expect(results.getByRole('heading', { name: 'Rodamiento 6206' })).toBeVisible()
    await expect(results.getByRole('heading', { name: 'Filtro de pelusa' })).toBeHidden()
  })
})

test('a visitor moves through the pages of the catalog', async ({ page }) => {
  const parts = page.getByRole('main').getByText(/^Ref\. /)
  const pages = page.getByRole('navigation', { name: 'Páginas' })

  await given('the first page, with 10 parts', async () => {
    await page.goto('/catalogo')
    await expect(parts).toHaveCount(10)
    await expect(pages).toContainText('Mostrando 1 a 10 de 15')
  })
  await when('the visitor opens the next page', async () => {
    await pages.getByRole('button', { name: 'Página siguiente' }).click()
  })
  await then('the other 5 parts appear from the top of the page', async () => {
    await expect(pages).toContainText('Mostrando 11 a 15 de 15')
    await expect(parts).toHaveCount(5)
    await expect(page.getByRole('heading', { name: 'Catálogo', level: 1 })).toBeInViewport()
  })
  await then('the current page number is highlighted', async () => {
    await expect(pages.getByRole('button', { name: 'Página 2' })).toHaveCSS('color', WHITE)
    await expect(pages.getByRole('button', { name: 'Página 2' })).not.toHaveCSS('background-color', WHITE)
  })
})

test('a filtered catalog can be reloaded and shared', async ({ page }) => {
  const search = page.getByRole('searchbox', { name: 'Buscar repuestos' })

  await given('a search in the catalog', async () => {
    await page.goto('/catalogo')
    await search.fill('rodamiento')
    await search.press('Enter')
    await expect(page.getByText('4 repuestos', { exact: true })).toBeVisible()
    await expect(page).toHaveURL(/buscar=rodamiento/)
  })
  await when('the visitor reloads the page', async () => {
    await page.reload()
  })
  await then('the same results and search text remain', async () => {
    await expect(page.getByText('4 repuestos', { exact: true })).toBeVisible()
    await expect(search).toHaveValue('rodamiento')
  })
})

test('removing the filters also clears the search box', async ({ page }) => {
  await given('a shared address with a search', async () => {
    await page.goto('/catalogo?buscar=rodamiento')
  })
  await when('the visitor removes every filter', async () => {
    await page.getByRole('button', { name: 'Quitar todos' }).click()
  })
  await then('the 15 parts return, with an empty search box and a clean address', async () => {
    await expect(page.getByText('15 repuestos', { exact: true })).toBeVisible()
    await expect(page.getByRole('searchbox', { name: 'Buscar repuestos' })).toHaveValue('')
    await expect(page).toHaveURL(/\/catalogo$/)
  })
})

test('the price and the purchase button appear without scrolling', async ({ page }) => {
  await when('the visitor opens a part', async () => {
    await page.goto('/repuesto/AGV-102')
  })
  await then('the page has its own title and the purchase is on the first screen', async () => {
    await expect(page).toHaveTitle('Bomba centrífuga con motor | Repueb')
    await expect(page.getByText('$ 1.680.000').first()).toBeInViewport()
    await expect(page.getByRole('button', { name: 'Simular compra' })).toBeInViewport({ ratio: 1 })
    const isUncovered = await page.getByRole('button', { name: 'Simular compra' }).evaluate((button) => {
      const { x, y, width, height } = button.getBoundingClientRect()
      return button.contains(document.elementFromPoint(x + width / 2, y + height - 2))
    })
    expect(isUncovered).toBe(true)
  })
})

test('a quantity larger than the stock is corrected', async ({ page }) => {
  const quantity = page.getByRole('spinbutton', { name: 'Cantidad' })

  await given('a part with 6 units', async () => {
    await page.goto('/repuesto/AGV-102')
  })
  await when('the visitor types 50', async () => {
    await quantity.fill('50')
    await quantity.press('Tab')
  })
  await then('the quantity becomes 6', async () => {
    await expect(quantity).toHaveValue('6')
  })
})

test('an address that does not exist explains it', async ({ page }) => {
  await when('the visitor opens a wrong address', async () => {
    await page.goto('/no-existe')
  })
  await then('a message offers the catalog', async () => {
    await expect(page.getByRole('heading', { name: 'Esta página no existe' })).toBeVisible()
    await expect(page.getByRole('main').getByRole('link', { name: 'Ir al catálogo' })).toBeVisible()
  })
})

test('a visitor browses one category', async ({ page }) => {
  await given('the home page', async () => {
    await page.goto('/')
  })
  await when('the visitor chooses the seals category', async () => {
    await page
      .getByRole('main')
      .getByRole('button', { name: /^Sellos/ })
      .click()
  })
  await then('the catalog shows only its 2 parts', async () => {
    await expect(page).toHaveURL(/catalogo/)
    await expect(page.getByText('2 repuestos', { exact: true })).toBeVisible()
  })
})

test('a simulated purchase reaches the administrator panel', async ({ page }) => {
  const dialog = page.getByRole('dialog')

  await given('a part with 6 units and 2 chosen to buy', async () => {
    await page.goto('/repuesto/AGV-102')
    await page.getByRole('button', { name: 'Agregar una' }).click()
    await page.getByRole('button', { name: 'Simular compra' }).click()
    await expect(dialog).toContainText('3.360.000')
  })
  await when('the visitor confirms the purchase and opens the panel', async () => {
    await dialog.getByRole('button', { name: 'Confirmar compra simulada' }).click()
    await expect(dialog).toContainText('Compra simulada con éxito')
    await dialog.getByRole('button', { name: 'Ver en el panel' }).click()
  })
  await then('the panel shows the new stock value and the movement', async () => {
    await expect(page.getByRole('heading', { name: 'Resumen' })).toBeVisible()
    await expect(page.getByRole('switch', { name: 'Perfil de administrador' })).toBeChecked()
    await expect(page.getByText('26.597.000')).toBeVisible()
    await expect(page.getByRole('listitem').filter({ hasText: 'Compra simulada' })).toContainText('Quedan 4')
  })
})

test('a sold out part cannot be bought', async ({ page }) => {
  await when('the visitor opens a sold out part', async () => {
    await page.goto('/repuesto/SEC-502')
  })
  await then('the purchase button is disabled', async () => {
    await expect(page.getByRole('main').getByRole('button', { name: 'Agotado' })).toBeDisabled()
  })
})

test('Nayita answers and links to the part', async ({ page }) => {
  const chat = page.getByRole('dialog')

  await given('the chat open on the home page', async () => {
    await page.goto('/')
    await page.getByRole('button', { name: /Pregúntele a Nayita/ }).click()
  })
  await when('the visitor asks for a price', async () => {
    await chat.getByPlaceholder('Escríbale a Nayita').fill('Precio del rodamiento 6206')
    await page.keyboard.press('Enter')
  })
  await then('the answer gives the availability and links to the part', async () => {
    await expect(chat).toContainText('Quedan 34 unidades')
    await chat.getByRole('link', { name: /Rodamiento 6206/ }).click()
    await expect(page).toHaveURL(/TRA-202/)
  })
})

test('Nayita shows an answer written with AI', async ({ page }) => {
  const chat = page.getByRole('dialog')

  await given('the chat open and Gemini available', async () => {
    await page.route('**/api/chat', (route) =>
      route.fulfill({
        json: {
          specialist: 'catalogo',
          text: 'Sí, le sirve para la de 20 kg.',
          skus: ['TRA-202'],
          suggestions: ['¿Y cuántos necesito?'],
        },
      }),
    )
    await page.goto('/')
    await page.getByRole('button', { name: /Pregúntele a Nayita/ }).click()
    await expect(chat).toContainText('No escriba datos personales')
  })
  await when('the visitor asks something of their own', async () => {
    await chat.getByPlaceholder('Escríbale a Nayita').fill('¿Ese rodamiento le sirve a mi lavadora?')
    await page.keyboard.press('Enter')
  })
  await then('the answer, its label, the part and the next question appear', async () => {
    await expect(chat).toContainText('Sí, le sirve para la de 20 kg.')
    await expect(chat).toContainText('Respuesta con IA')
    await expect(chat.getByRole('link', { name: /Rodamiento 6206/ })).toBeVisible()
    await expect(chat.getByRole('button', { name: '¿Y cuántos necesito?' })).toBeVisible()
  })
})

test('Nayita still answers when Gemini fails', async ({ page }) => {
  const chat = page.getByRole('dialog')

  await given('the chat open and Gemini out of service', async () => {
    await page.route('**/api/chat', (route) => route.fulfill({ status: 502 }))
    await page.goto('/')
    await page.getByRole('button', { name: /Pregúntele a Nayita/ }).click()
  })
  await when('the visitor asks for a part', async () => {
    await chat.getByPlaceholder('Escríbale a Nayita').fill('¿Tienen el rodamiento 6206?')
    await page.keyboard.press('Enter')
  })
  await then('the rules answer without the AI label', async () => {
    await expect(chat).toContainText('Quedan 34 unidades')
    await expect(chat).not.toContainText('Respuesta con IA')
  })
})
