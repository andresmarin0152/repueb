import type { CatalogProduct } from './catalog.js'
import { parseChatReply, SKU, type ChatReply, type Specialist } from './contract.js'
import { AssistantError } from './error.js'

const PLACEHOLDER = /\{(precio|existencias):([a-z]{3}-\d{3})\}/gi
const TOUCHED_PLACEHOLDER = /\d\{|\}[.,'’]?\d/
const MONEY =
  /[$€£¥]|\d\s*k(?![\p{L}\d])|\b(?:pesos|cop|usd|eur|euros?|d[oó]lar(?:es)?|mil(?!\s+gracias)|mill[oó]n(?:es)?)(?![\p{L}\d])/iu
const STOCK = /quedan?\s+\d|\d\s+(?:unidad|existencia)/i
const LOOSE_SKU = /[A-Z]{3} ?\d{3}(?!\d)/
const CONTACT = /https?:|www\.|@|[a-z\d]\.[a-z]{2,}|(?:\d[\s-]?){7,}/i
const UNUSUAL = /[{}]|(?![0-9])\p{Nd}/u
const NUMBER = /\d+(?:[\s'’]\d{3})+(?!\d)|\d[\d.,]*/g
const SHOWN_ON_CARD = /precio|cu[aá]nto (?:cuesta|vale)|cu[aá]nt[ao]s (?:unidades|hay|quedan)|existencias|hay disponib/i
const CAPACITY = /\d+(?=\s*kg)/gi
const LARGEST_FREE_NUMBER = 999
const INVISIBLE = /\p{Cf}/gu
const DASH = /[‐‑‒–−]/g

const clean = (text: string) => text.normalize('NFKC').replace(INVISIBLE, '').replace(DASH, '-')
const REPEATED_UNITS = /(\d unidad(?:es)?) unidad(?:es)?(?!\p{L})/giu
const digits = (text: string) => text.replace(/\D/g, '')
const numbersIn = (text: string) => (text.match(NUMBER) ?? []).map(digits)
const pesos = (amount: number) => `$\u00A0${amount.toLocaleString('es-CO')}`
const units = (stock: number) => (stock === 1 ? '1 unidad' : `${stock} unidades`)

const findSeen = (sku: string, seen: CatalogProduct[]) => seen.find((product) => product.sku === sku.toUpperCase())

const isTrustworthy = (text: string, seen: CatalogProduct[]) => {
  const plain = text.replace(PLACEHOLDER, '$2')
  const withoutSkus = plain.replace(SKU, '')
  const known = new Set(
    seen.flatMap(({ name, description, specifications }) =>
      numbersIn([name, description, ...specifications.map(({ value }) => value)].join(' ')),
    ),
  )
  return (
    (plain.match(SKU) ?? []).every((sku) => findSeen(sku, seen)) &&
    !TOUCHED_PLACEHOLDER.test(text) &&
    ![MONEY, STOCK, LOOSE_SKU, CONTACT, UNUSUAL].some((pattern) => pattern.test(withoutSkus)) &&
    numbersIn(withoutSkus).every((number) => Number(number) <= LARGEST_FREE_NUMBER || known.has(number))
  )
}

const fill = (text: string, seen: CatalogProduct[]) =>
  text
    .replace(PLACEHOLDER, (_match, field: string, sku: string) => {
      const product = findSeen(sku, seen)
      if (!product) throw new AssistantError('The answer uses a part that was not looked up')
      return field.toLowerCase() === 'precio' ? pesos(product.price_cop) : units(product.stock)
    })
    .replace(REPEATED_UNITS, '$1')

const isAlreadyAnswered = (suggestion: string, text: string, hasCards: boolean) => {
  const named: string[] = text.match(CAPACITY) ?? []
  const asked = suggestion.match(CAPACITY) ?? []
  return (hasCards && SHOWN_ON_CARD.test(suggestion)) || asked.some((capacity) => named.includes(capacity))
}

export const checkAnswer = (specialist: Specialist, answer: unknown, seen: CatalogProduct[]): ChatReply => {
  const { text, skus, suggestions } = Object(answer) as Record<string, unknown>
  if (typeof text !== 'string' || !Array.isArray(skus) || !Array.isArray(suggestions))
    throw new AssistantError('The answer has an invalid format')
  const written = clean(text)
  if (!isTrustworthy(written, seen)) throw new AssistantError('The answer has data that is not in the catalog')

  const shown = skus.filter((sku) => seen.some((product) => product.sku === sku))
  const reply = parseChatReply({
    specialist,
    text: fill(written, seen),
    skus: shown,
    suggestions: suggestions.filter(
      (item) =>
        typeof item === 'string' &&
        !item.includes('{') &&
        isTrustworthy(clean(item), seen) &&
        !isAlreadyAnswered(clean(item), written, shown.length > 0),
    ),
  })
  if (!reply) throw new AssistantError('The answer is empty or too long')
  return reply
}
