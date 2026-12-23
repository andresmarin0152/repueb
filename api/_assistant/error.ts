export class AssistantError extends Error {
  override name = 'AssistantError'
}

const NETWORK_CODE = /^[A-Z][A-Z_]+$/

const networkCode = ({ cause }: Error) => {
  const code = typeof cause === 'object' && cause !== null && 'code' in cause ? String(cause.code) : ''
  return NETWORK_CODE.test(code) ? ` ${code}` : ''
}

export const describeError = (error: unknown) => {
  if (error instanceof AssistantError) return error.message
  return error instanceof Error ? `${error.name}${networkCode(error)}` : 'Unknown error'
}
