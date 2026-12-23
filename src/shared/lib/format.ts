const LOCALE = 'es-CO'
const pesos = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })
const moment = new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

const day = new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'long' })

export const formatDay = (date: Date) => day.format(date)
export const formatPrice = (value: number) => pesos.format(value)
export const formatDate = (iso: string) => moment.format(new Date(iso))
export const formatUnits = (value: number) => `${value} ${value === 1 ? 'unidad' : 'unidades'}`
export const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
