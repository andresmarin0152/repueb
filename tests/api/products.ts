import type { CatalogProduct } from '../../api/_assistant/catalog'

const washer = { type: 'washer', capacity_kg: 20 }
const dryer = { type: 'dryer', capacity_kg: 30 }

const product = (changes: Partial<CatalogProduct>): CatalogProduct => ({
  sku: 'TRA-202',
  name: 'Rodamiento 6206',
  category: 'transmision',
  description: 'Soporta el eje del tambor.',
  price_cop: 45_000,
  stock: 34,
  min_stock: 10,
  machines: [washer],
  specifications: [],
  symptoms: ['hace ruido'],
  ...changes,
})

export const PRODUCTS = [
  product({}),
  product({ sku: 'TRA-204', name: 'Rodamiento abierto de bolas', price_cop: 38_000, stock: 0 }),
  product({
    sku: 'AGV-102',
    name: 'Bomba de drenaje',
    category: 'agua-vapor',
    price_cop: 1_680_000,
    stock: 3,
    min_stock: 5,
    description: 'Mueve el agua.',
    machines: [{ type: 'washer', capacity_kg: 35 }],
    symptoms: ['no drena'],
  }),
  product({
    sku: 'AGV-101',
    name: 'Electroválvula de agua',
    category: 'agua-vapor',
    price_cop: 318_000,
    description: 'Controla la entrada.',
    machines: [{ type: 'washer', capacity_kg: 60 }],
    symptoms: ['no llena'],
  }),
  product({
    sku: 'SEC-501',
    name: 'Filtro de pelusa',
    category: 'secado',
    price_cop: 62_000,
    description: 'Atrapa la pelusa.',
    machines: [dryer],
    symptoms: ['seca lento'],
  }),
]
