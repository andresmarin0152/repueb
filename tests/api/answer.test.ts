import { describe, expect, it } from 'vitest'
import { checkAnswer } from '../../api/_assistant/answer'
import { SPECIALIST } from '../../api/_assistant/contract'
import { PRODUCTS } from './products'

const SEEN = PRODUCTS.filter((product) => product.sku === 'TRA-202')
const check = (text: string, skus: string[] = [], suggestions: string[] = []) =>
  checkAnswer(SPECIALIST.CATALOG, { text, skus, suggestions }, SEEN)

describe('checkAnswer', () => {
  it('writes the real price and stock in place of the marks', () => {
    const text = 'El Rodamiento 6206 vale {precio:TRA-202} y quedan {existencias:TRA-202}.'

    const reply = check(text)

    expect(reply.text.replace(/\s/g, ' ')).toBe('El Rodamiento 6206 vale $ 45.000 y quedan 34 unidades.')
  })

  it('does not repeat the word for units', () => {
    const reply = check('Quedan {existencias:TRA-202} unidades.')

    expect(reply.text).toBe('Quedan 34 unidades.')
  })

  it.each([
    '¡Mil gracias por escribir!',
    'Revise 2 piezas cada 30 días.',
    'Sirve para equipos de 20 kg, con 120 o 230 voltios.',
    'La referencia TRA-202 le sirve.',
  ])('accepts "%s"', (text) => {
    const reply = check(text)

    expect(reply.text).toBe(text)
  })

  it.each([
    'Vale $ 45.000.',
    'Vale 1.000',
    'Vale COP 1.000',
    'Vale 10 mil pesos',
    'Vale mil pesos',
    'Vale 58 pesos',
    'Vale ＄1.000',
    'Vale EUR 5',
    'Vale ١٠٠٠',
    'Vale 2 millones',
    'Vale {precio:SEC-501}',
    'Vale {total}',
    'Quedan 99.',
    'Hay 99 unidades.',
    'Vale {precio:TRA-202}.000',
    'Vale {precio:TRA-202},50',
    'Vale 1{precio:TRA-202}',
    'Vale 1 000',
    'Vale 1’000',
    'Vale 45k',
    'Vale 1.\u200B000',
    'Use SEC–999.',
    'Use SEC 999.',
    'Use xSEC-999.',
    'Use SEC-\u200B999.',
    'Visite evil.test',
    'Use SEC-999.',
    'Use TRA-2021.',
    'Visite http://evil.test',
    'Escriba a x@evil.test',
    'Llame al 300 000 0000',
  ])('rejects "%s"', (text) => {
    const answer = () => check(text)

    expect(answer).toThrow()
  })

  it('removes invented references before keeping the first four', () => {
    const skus = ['XXX-001', 'XXX-002', 'XXX-003', 'XXX-004', 'TRA-202']

    const reply = check('Mire esta.', skus)

    expect(reply.skus).toEqual(['TRA-202'])
  })

  it('removes suggestions that the answer or its cards already resolve', () => {
    const suggestions = [
      '¿Sirve para la de 20 kg?',
      '¿Cuánto cuesta?',
      '¿Cuántas unidades hay?',
      '¿Sirve para la de 35 kg?',
    ]

    const reply = check('Sirve para la lavadora de 20 kg.', ['TRA-202'], suggestions)

    expect(reply.suggestions).toEqual(['¿Sirve para la de 35 kg?'])
  })

  it('removes suggestions with data that is not in the catalog', () => {
    const suggestions = ['¿Compro TRA-999?', '¿TRA-202 a $ 1.000?', '¿Y {precio:TRA-202}?', '¿Para qué sirve TRA-202?']

    const reply = check('Listo', [], suggestions)

    expect(reply.suggestions).toEqual(['¿Para qué sirve TRA-202?'])
  })
})
