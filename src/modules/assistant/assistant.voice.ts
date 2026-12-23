import { ASSISTANT } from './assistant.types'

const NOON = 12
const EVENING = 19

const timeGreeting = (hour = new Date().getHours()) =>
  hour < NOON ? '¡Buenos días!' : hour < EVENING ? '¡Buenas tardes!' : '¡Buenas noches!'

export const VOICE = {
  welcome: () =>
    `${timeGreeting()} Soy ${ASSISTANT.NAME}, qué gusto saludarle. Cuénteme qué necesita o qué le pasa a su equipo, y lo resolvemos juntos. Si quiere, empiece por una de estas ideas:`,
  hello: () =>
    `${timeGreeting()} ¡Qué alegría tenerle por aquí! ¿Le ayudo a buscar una pieza o prefiere que revisemos una falla?`,
  thanks: '¡Con muchísimo gusto! Para eso estoy. ¿Aprovechamos para revisar algo más de su lavandería?',
  ideas:
    '¡Me encanta que piense en prevenir! Yo empezaría por estas tres piezas: suelen ensuciarse o gastarse primero y cuestan poco frente a una parada.',
  available: (units: string) => `¡Y hay existencias! Quedan ${units}.`,
  soldOut: 'Por ahora está agotado, pero no se preocupe: tengo alternativas para mostrarle.',
  soldOutAlone: 'Por ahora está agotado. Le sugiero pedirlo pronto para que no le haga falta.',
  alternatives:
    '¡Claro que sí! Estas piezas del mismo tipo tienen existencias. Compare las medidas antes de cambiarla.',
  noAlternatives:
    'Busqué con cuidado y por ahora no hay otra pieza del mismo tipo con existencias. ¿Seguimos con otra idea?',
  diagnosis:
    'Sin afanes, vamos paso a paso. Con esa falla yo revisaría primero estas piezas. Antes de cambiarlas, confirme la causa con un técnico.',
  found: '¡Lo encontré!',
  foundMany: '¡Aquí tengo varias opciones para usted!',
  outOfStock: (count: number) =>
    count === 1
      ? 'Solo hay un repuesto agotado. Es buen momento para pedirlo:'
      : `Hay ${count} repuestos agotados. Le sugiero pedirlos pronto:`,
  lowStock: (count: number) =>
    count === 1
      ? 'Hay un repuesto por debajo de su mínimo. Yo lo repondría primero:'
      : `Hay ${count} repuestos por debajo de su mínimo. Yo los repondría primero:`,
  allGood: '¡Excelente! No hay repuestos en esa situación.',
  notFound:
    'No encontré esa pieza, pero no nos rendimos. Pruebe con la referencia, el nombre o cuénteme la falla. También puede empezar por aquí:',
  error: 'Ay, se me complicó responderle. ¿Lo intentamos de nuevo?',
} as const
