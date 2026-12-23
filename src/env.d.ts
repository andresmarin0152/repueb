/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ASSISTANT?: string
  readonly VITE_DATA_SOURCE?: string
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string
}
