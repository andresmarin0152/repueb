import type { CatalogProduct } from './catalog.js'
import type { FunctionTool } from './gemini.js'

const MAX_RESULTS = 15
const MIN_WORD = 3
const MIN_PREFIX = 4
const MIN_SUFFIX = 6
const MAX_ARGUMENT = 200
const NAME_SCORE = 2
const STATUS = { AVAILABLE: 'available', LOW: 'low', OUT: 'out' } as const
type Status = (typeof STATUS)[keyof typeof STATUS]

export const TOOL = {
  SEARCH: 'search_products',
  DETAIL: 'get_product',
  STATUS: 'list_by_stock_status',
  SYMPTOM: 'find_by_symptom',
} as const
export type ToolName = (typeof TOOL)[keyof typeof TOOL]

const tool = (name: ToolName, description: string, properties: Record<string, unknown>): FunctionTool => ({
  type: 'function',
  name,
  description,
  parameters: { type: 'object', properties, required: Object.keys(properties) },
})

export const TOOLS: Record<ToolName, FunctionTool> = {
  search_products: tool(
    TOOL.SEARCH,
    'Finds spare parts by name, use or machine, for example "rodamiento lavadora 20 kg". Use a few Spanish words.',
    { query: { type: 'string' } },
  ),
  get_product: tool(TOOL.DETAIL, 'Returns one spare part by its exact reference, for example TRA-202.', {
    sku: { type: 'string' },
  }),
  list_by_stock_status: tool(TOOL.STATUS, 'Lists spare parts by stock status.', {
    status: { type: 'string', enum: Object.values(STATUS) },
  }),
  find_by_symptom: tool(
    TOOL.SYMPTOM,
    'Finds the parts with a known symptom, for example "lavadora no drena". Write the verb in simple present, like "no calienta" or "gotea". An empty list means the failure is unknown.',
    { failure: { type: 'string' } },
  ),
}

const IGNORED = new Set([
  'para',
  'por',
  'con',
  'sin',
  'los',
  'las',
  'del',
  'una',
  'uno',
  'que',
  'mas',
  'esta',
  'este',
  'tiene',
  'tienen',
  'hace',
  'sirve',
  'precio',
  'cuanto',
  'vale',
  'cuesta',
  'repuesto',
  'pieza',
  'lavadora',
  'secadora',
  'kilo',
  'maquina',
  'equipo',
  'tipo',
  'uso',
  'material',
])
const NEGATION = /\b(?:no|ni|sin|nunca|dejo|deja|poco)\b/
const MACHINE = { WASHER: 'washer', DRYER: 'dryer' } as const
const MACHINE_NAME: Record<string, string> = { [MACHINE.WASHER]: 'lavadora', [MACHINE.DRYER]: 'secadora' }
const CAPACITY = /(\d{1,4})\s*(?:kg|kilos?)\b/
const NUMBERED_MACHINE = /(?:lavadora|secadora)s?\s+(?:de\s+)?(\d{1,4})\b/

const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
const topics = (text: string) =>
  normalize(text)
    .replace(CAPACITY, ' ')
    .split(/[^a-z0-9]+/)
    .flatMap((word) =>
      [word, word.replace(/s$/, '')].some((form) => IGNORED.has(form)) ? [] : [word.replace(/s$/, '')],
    )
    .filter((word) => word.length >= MIN_WORD)

const isSameWord = (one: string, other: string) => {
  const [short, long] = one.length < other.length ? [one, other] : [other, one]
  if (short === long) return true
  if (/\d/.test(short + long)) return false
  return (short.length >= MIN_PREFIX && long.startsWith(short)) || (short.length >= MIN_SUFFIX && long.endsWith(short))
}
const includesWord = (words: string[], wanted: string) => words.some((word) => isSameWord(word, wanted))

const machineIn = (text: string, products: CatalogProduct[]) => {
  const plain = normalize(text)
  const types = Object.values(MACHINE).filter((type) => plain.includes(MACHINE_NAME[type]!))
  const numbered = Number(plain.match(NUMBERED_MACHINE)?.[1])
  const isRealCapacity = products.some(({ machines }) => machines.some(({ capacity_kg }) => capacity_kg === numbered))
  const capacity = Number(plain.match(CAPACITY)?.[1] ?? (isRealCapacity ? numbered : 0))
  const fits = ({ machines }: CatalogProduct) =>
    machines.some(
      ({ type, capacity_kg }) =>
        (!types.length || types.some((wanted) => wanted === type)) && (!capacity || capacity_kg === capacity),
    )
  return { isMentioned: types.length > 0 || capacity > 0, fits }
}

const search = (query: string, products: CatalogProduct[]) => {
  const { isMentioned, fits } = machineIn(query, products)
  const wanted = topics(query)
  if (!wanted.length) return isMentioned ? products.filter(fits) : []
  return products
    .filter(fits)
    .map((product) => {
      const name = topics(`${product.sku} ${product.name}`)
      const details = topics(
        [
          product.category,
          product.description,
          ...product.specifications.flatMap(({ name: label, value }) => [label, value]),
        ].join(' '),
      )
      const score = wanted.reduce(
        (total, word) => total + (includesWord(name, word) ? NAME_SCORE : includesWord(details, word) ? 1 : 0),
        0,
      )
      return { product, score }
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ product }) => product)
}

const findBySymptom = (failure: string, products: CatalogProduct[]) => {
  const said = topics(failure)
  const isNegative = (text: string) => NEGATION.test(normalize(text))
  const isKnown = (symptom: string) =>
    (!isNegative(symptom) || isNegative(failure)) &&
    topics(symptom).length > 0 &&
    topics(symptom).every((word) => includesWord(said, word))
  return products.filter(machineIn(failure, products).fits).filter(({ symptoms }) => symptoms.some(isKnown))
}

const statusOf = ({ stock, min_stock }: CatalogProduct): Status =>
  stock === 0 ? STATUS.OUT : stock <= min_stock ? STATUS.LOW : STATUS.AVAILABLE

const RUN: Record<ToolName, (value: string, products: CatalogProduct[]) => CatalogProduct[]> = {
  search_products: search,
  get_product: (sku, products) => products.filter((item) => normalize(item.sku) === normalize(sku.trim())),
  list_by_stock_status: (status, products) => products.filter((item) => statusOf(item) === status),
  find_by_symptom: findBySymptom,
}

const publicFields = (product: CatalogProduct) => ({
  sku: product.sku,
  name: product.name,
  description: product.description,
  price_cop: product.price_cop,
  stock: product.stock,
  status: statusOf(product),
  machines: product.machines.map(({ type, capacity_kg }) => `${MACHINE_NAME[type] ?? type} ${capacity_kg} kg`),
  specifications: product.specifications,
  symptoms: product.symptoms,
})

const argumentOf = (name: ToolName, args: unknown) => {
  const [field] = TOOLS[name].parameters.required
  const value =
    field && typeof args === 'object' && args !== null ? (args as Record<string, unknown>)[field] : undefined
  return typeof value === 'string' ? value.slice(0, MAX_ARGUMENT) : ''
}

export const runTool = (name: ToolName, args: unknown, products: CatalogProduct[]) => {
  const matches = RUN[name](argumentOf(name, args), products)
  const found = matches.slice(0, MAX_RESULTS)
  return { found, result: { total: matches.length, products: found.map(publicFields) } }
}
