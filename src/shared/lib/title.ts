const BRAND = 'Repueb'
const DEFAULT_TITLE = `${BRAND} | Repuestos para lavandería industrial`

export const setPageTitle = (title?: string) => {
  document.title = title ? `${title} | ${BRAND}` : DEFAULT_TITLE
}
