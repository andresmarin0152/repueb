import { ENV } from './env'

const DATA_SOURCE = { SAMPLE: 'sample', SUPABASE: 'supabase' } as const
export type DataSource = (typeof DATA_SOURCE)[keyof typeof DATA_SOURCE]

const current: DataSource = ENV.DATA_SOURCE === DATA_SOURCE.SUPABASE ? DATA_SOURCE.SUPABASE : DATA_SOURCE.SAMPLE

export const pickAdapter = <Adapter>(adapters: Record<DataSource, Adapter>): Adapter => adapters[current]
