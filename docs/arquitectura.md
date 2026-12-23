# Arquitectura y decisiones

## Capas

| Capa | Responsabilidad | Ejemplo |
| --- | --- | --- |
| Vista | Arma una página | `InventoryView.vue` |
| Componente | Muestra datos y emite eventos | `MovementDialog.vue` |
| Composable | Guarda el estado y coordina | `useInventory.ts` |
| Servicio | Reglas puras, sin Vue ni red | `inventory.service.ts` |
| Adaptador | Lee y escribe en la fuente de datos | `inventory.supabase.adapter.ts` |

Cada módulo expone lo que otros pueden usar en su `index.ts`.

## Cambiar de proveedor de datos

Cada módulo define un contrato, por ejemplo:

```ts
export interface InventoryAdapter {
  fetchMovements: () => Promise<Movement[]>
  registerMovement: (input: MovementInput) => Promise<Movement>
}
```

Hoy hay dos implementaciones: `sample` y `supabase`. `VITE_DATA_SOURCE` elige cuál se usa. Para agregar otra:

1. Escriba el adaptador que cumpla el contrato en cada módulo.
2. Agregue su nombre en `src/shared/config/data-source.ts`. TypeScript señalará lo que falte.

## Decisiones

**Sin servidor propio.** Supabase ya ofrece la API y PostgreSQL valida los movimientos. Un servidor intermedio solo repetiría ese trabajo. La excepción es Gemini: su clave es secreta, así que vive en una [función de Vercel](asistente.md).

**La regla de existencias está en dos lugares.** La interfaz la usa para avisar al instante. La base la usa para garantizarla, incluso con dos compras al mismo tiempo. Las pruebas de integración verifican la de la base.

**Sin textos mágicos.** Estados, tipos, motivos y rutas son constantes tipadas. Los errores de la base son códigos y la interfaz los traduce.

**Datos de ejemplo iguales a los de la base.** Permiten probar la app sin instalar nada. Una prueba de integración compara ambos catálogos.
