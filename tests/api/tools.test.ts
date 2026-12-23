import { describe, expect, it } from 'vitest'
import { runTool, TOOL, type ToolName } from '../../api/_assistant/tools'
import { PRODUCTS } from './products'

const find = (name: ToolName, args: unknown) => runTool(name, args, PRODUCTS).found.map((product) => product.sku)

describe('runTool', () => {
  it.each([
    ['a plural name', { query: 'rodamientos' }, ['TRA-202', 'TRA-204']],
    ['the closest part first', { query: 'rodamiento de bolas' }, ['TRA-204', 'TRA-202']],
    ['a machine and its capacity', { query: 'repuestos para lavadora de 35 kg' }, ['AGV-102']],
    ['a capacity without its unit', { query: 'lavadora 20' }, ['TRA-202', 'TRA-204']],
    ['a part for a machine it does not fit', { query: 'bomba para secadora' }, []],
    ['a part that does not exist, with a known machine', { query: 'correa para secadora' }, []],
    ['the end of a compound name', { query: 'válvula' }, ['AGV-101']],
    ['a part number after the machine', { query: 'rodamiento para lavadora 6206' }, ['TRA-202', 'TRA-204']],
    ['a missing part described with common labels', { query: 'correa tipo V de uso industrial' }, []],
    ['another topic', { query: 'pizza para las fiestas' }, []],
    ['only common words', { query: 'cuánto vale el repuesto' }, []],
  ])('searches %s', (_case, args, expected) => {
    const skus = find(TOOL.SEARCH, args)

    expect(skus).toEqual(expected)
  })

  it.each([
    ['a known failure', { failure: 'La lavadora no drena' }, ['AGV-102']],
    ['another form of the word', { failure: 'mi lavadora dejó de drenar' }, ['AGV-102']],
    ['a failure of a numbered machine', { failure: 'la lavadora 2 no drena' }, ['AGV-102']],
    ['the opposite of a known failure', { failure: 'La lavadora drena todo el tiempo' }, []],
    ['a failure of another machine', { failure: 'La secadora no drena' }, []],
    ['an unknown failure', { failure: 'La lavadora tiene una luz roja' }, []],
  ])('looks for %s', (_case, args, expected) => {
    const skus = find(TOOL.SYMPTOM, args)

    expect(skus).toEqual(expected)
  })

  it.each([
    ['an exact reference in any case', TOOL.DETAIL, { sku: 'agv-102' }, ['AGV-102']],
    ['the sold out list', TOOL.STATUS, { status: 'out' }, ['TRA-204']],
    ['the low stock list', TOOL.STATUS, { status: 'low' }, ['AGV-102']],
    ['arguments of the wrong type', TOOL.DETAIL, { sku: 5 }, []],
    ['missing arguments', TOOL.SEARCH, null, []],
  ])('resolves %s', (_case, name, args, expected) => {
    const skus = find(name, args)

    expect(skus).toEqual(expected)
  })

  it('returns the symptoms so the model can explain the match', () => {
    const failure = { failure: 'no drena' }

    const { result } = runTool(TOOL.SYMPTOM, failure, PRODUCTS)

    expect(result.products[0]?.symptoms).toEqual(['no drena'])
  })

  it('tells how many parts exist when it returns only some', () => {
    const many = Array.from({ length: 20 }, () => PRODUCTS[0]!)

    const { result } = runTool(TOOL.STATUS, { status: 'available' }, many)

    expect(result.total).toBe(20)
    expect(result.products).toHaveLength(15)
  })
})
