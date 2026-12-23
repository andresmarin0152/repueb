const files = import.meta.glob<string>('@/assets/photos/*.webp', { eager: true, import: 'default' })
const byName = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.split('/').pop()?.replace('.webp', ''), url]),
)

export const photoUrl = (name: string) => byName[name] ?? ''
