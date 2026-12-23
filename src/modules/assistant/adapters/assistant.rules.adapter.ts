import { STOCK_STATUS, stockStatus, WASHERS, type Product } from '@/modules/catalog'
import { formatUnits, normalize } from '@/shared/lib/format'
import { ASK, askAlternatives, SPECIALIST, SUGGESTIONS, type AssistantReply } from '../assistant.types'
import type { AssistantAdapter } from './assistant.adapter'
import { VOICE } from '../assistant.voice'

const LATENCY_MS = 900
const MAX_RESULTS = 3
const MIN_WORD = 4
const MAINTENANCE_KIT: Product['sku'][] = ['SEC-501', 'AGV-103', 'SEL-402']
const IGNORED = new Set([
  'precio',
  'cuesta',
  'cuanto',
  'tienen',
  'repuesto',
  'repuestos',
  'para',
  'sirve',
  'lavadora',
  'secadora',
  'hola',
  'buenas',
  'buenos',
  'dias',
  'tardes',
  'noches',
  'gracias',
])
const INTENT = {
  ALTERNATIVES: /alternativ|parecid|similar|reemplaz/,
  OUT: /agotad|sin existencia/,
  LOW: /stock bajo|pocas|por agotarse|reponer/,
  IDEAS: /idea|suger|recomiend|mantenimiento|prevenir|consejo/,
  THANKS: /gracias|muy amable|genial|perfecto/,
  HELLO: /^(hola|buen|saludos|que tal|hey)/,
}

const reply = (
  specialist: AssistantReply['specialist'],
  text: string,
  products: Product[],
  suggestions: string[],
): AssistantReply => ({ specialist, text, skus: products.map((item) => item.sku), suggestions })

const kind = (product: Product) => normalize(product.name).split(' ')[0]?.replace(/s$/, '')

const alternativesTo = (product: Product, products: Product[]) =>
  products
    .filter(
      (item) =>
        item.sku !== product.sku &&
        item.category === product.category &&
        kind(item) === kind(product) &&
        item.stock > 0,
    )
    .slice(0, MAX_RESULTS)

const nextIdeas = (product: Product, products: Product[]) => [
  alternativesTo(product, products).length ? askAlternatives(product.sku) : ASK.LOW,
  ASK.IDEAS,
]

const availability = (product: Product, products: Product[]) =>
  product.stock
    ? VOICE.available(formatUnits(product.stock))
    : alternativesTo(product, products).length
      ? VOICE.soldOut
      : VOICE.soldOutAlone

const describe = (product: Product, products: Product[], intro: string) =>
  reply(SPECIALIST.CATALOG, `${intro} ${availability(product, products)}`, [product], nextIdeas(product, products))

const alternatives = (product: Product, products: Product[]) => {
  const found = alternativesTo(product, products)
  return reply(SPECIALIST.CATALOG, found.length ? VOICE.alternatives : VOICE.noAlternatives, found, [
    ASK.IDEAS,
    ASK.LOW,
  ])
}

const byStatus = (status: typeof STOCK_STATUS.OUT | typeof STOCK_STATUS.LOW, products: Product[]) => {
  const found = products.filter((item) => stockStatus(item) === status)
  const isOut = status === STOCK_STATUS.OUT
  const withAlternatives = isOut ? found.find((item) => alternativesTo(item, products).length) : undefined
  const text = !found.length ? VOICE.allGood : isOut ? VOICE.outOfStock(found.length) : VOICE.lowStock(found.length)
  return reply(SPECIALIST.INVENTORY, text, found, [
    isOut ? ASK.LOW : ASK.OUT,
    withAlternatives ? askAlternatives(withAlternatives.sku) : ASK.IDEAS,
  ])
}

const diagnose = (text: string, products: Product[]) =>
  products
    .filter((item) => {
      const washer = item.equipment.some((id) => WASHERS.includes(id))
      const dryer = item.equipment.some((id) => !WASHERS.includes(id))
      return (
        item.symptoms.some((symptom) => text.includes(symptom)) &&
        (!text.includes('secadora') || dryer) &&
        (!text.includes('lavadora') || washer)
      )
    })
    .slice(0, MAX_RESULTS)

const search = (text: string, products: Product[]) => {
  const words = text
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= MIN_WORD && !IGNORED.has(word))
    .map((word) => word.replace(/e?s$/, ''))
  const score = (item: Product) => words.filter((word) => normalize(item.name).includes(word)).length
  const best = Math.max(0, ...products.map(score))
  return best ? products.filter((item) => score(item) === best).slice(0, MAX_RESULTS) : []
}

const route = (question: string, products: Product[]): AssistantReply => {
  const text = normalize(question).replace(/^[^a-z0-9]+/, '')
  const exact = products.find((item) => text.includes(normalize(item.sku)))
  if (exact)
    return INTENT.ALTERNATIVES.test(text) ? alternatives(exact, products) : describe(exact, products, exact.description)
  if (INTENT.OUT.test(text)) return byStatus(STOCK_STATUS.OUT, products)
  if (INTENT.LOW.test(text)) return byStatus(STOCK_STATUS.LOW, products)

  const causes = diagnose(text, products)
  if (causes.length) {
    const missing = causes.find((item) => !item.stock && alternativesTo(item, products).length)
    return reply(SPECIALIST.DIAGNOSIS, VOICE.diagnosis, causes, [
      missing ? askAlternatives(missing.sku) : ASK.LOW,
      ASK.IDEAS,
    ])
  }

  const found = search(text, products)
  if (found.length === 1 && found[0]) return describe(found[0], products, VOICE.found)
  if (found.length) return reply(SPECIALIST.CATALOG, VOICE.foundMany, found, [ASK.IDEAS, ASK.LOW])

  if (INTENT.IDEAS.test(text))
    return reply(
      SPECIALIST.HOST,
      VOICE.ideas,
      products.filter((item) => MAINTENANCE_KIT.includes(item.sku)),
      [ASK.LOW, ASK.NOISE, ASK.SLOW_DRY],
    )
  if (INTENT.THANKS.test(text)) return reply(SPECIALIST.HOST, VOICE.thanks, [], [ASK.IDEAS, ASK.LOW])
  if (INTENT.HELLO.test(text)) return reply(SPECIALIST.HOST, VOICE.hello(), [], SUGGESTIONS)
  return reply(SPECIALIST.CATALOG, VOICE.notFound, [], [ASK.NO_DRAIN, ASK.PRICE, ASK.IDEAS])
}

export const rulesAssistantAdapter: AssistantAdapter = {
  ask: async (question, products) => {
    await new Promise((resolve) => setTimeout(resolve, LATENCY_MS))
    return route(question, products)
  },
}
