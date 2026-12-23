# Base de datos

## Modelo

```mermaid
erDiagram
  categories ||--o{ products : clasifica
  products ||--o{ product_machines : ""
  machines ||--o{ product_machines : ""
  products ||--o{ product_specifications : ""
  specifications ||--o{ product_specifications : ""
  products ||--o{ product_symptoms : ""
  symptoms ||--o{ product_symptoms : ""
  products ||--o{ stock_movements : registra
  movement_reasons ||--o{ stock_movements : explica

  categories { smallint id PK
    text slug UK
    text name UK
    text hint }
  products { int id PK
    text sku UK
    smallint category_id FK
    text name UK
    text description
    text photo_key
    int price_cop
    int min_stock }
  machines { smallint id PK
    machine_type type
    smallint capacity_kg }
  product_machines { int product_id PK, FK
    smallint machine_id PK, FK }
  specifications { smallint id PK
    text name UK }
  product_specifications { int product_id PK, FK
    smallint specification_id PK, FK
    text value
    smallint position }
  symptoms { smallint id PK
    text phrase UK }
  product_symptoms { int product_id PK, FK
    smallint symptom_id PK, FK }
  movement_reasons { smallint id PK
    text slug UK
    text name UK
    movement_type type
    boolean is_public }
  stock_movements { bigint id PK
    int product_id FK
    smallint reason_id FK
    int quantity
    timestamptz created_at }
```

## Análisis de normalización

El punto de partida era un solo objeto por repuesto, con listas adentro, y movimientos con el tipo, el motivo y el saldo escritos en cada fila.

| Forma normal | Problema | Solución |
| --- | --- | --- |
| **1FN**: un valor por celda | Equipos, especificaciones y síntomas eran listas dentro del repuesto | Una tabla para cada concepto y otra que lo une con el repuesto |
| **1FN** | «Lavadora 20 kg» mezclaba dos datos | `machines` separa `type` y `capacity_kg` |
| **2FN**: depender de toda la clave | El nombre de la especificación se repetía en cada repuesto | `specifications` guarda el nombre; la tabla de unión guarda solo el valor y su orden |
| **3FN**: no depender de otra columna | El nombre y la descripción de la categoría dependían de la categoría, no del repuesto | Tabla `categories` |
| **3FN** | El tipo de movimiento depende del motivo: una venta siempre es una salida | `type` está en `movement_reasons` |
| **FNBC**: todo determinante es clave | Nombres y códigos también identifican una fila | Son claves únicas (`UK` en el diagrama) |
| **4FN**: listas independientes separadas | Equipos y síntomas de un repuesto no dependen entre sí | Una tabla de unión para cada lista |

### Datos que se calculan

Las existencias actuales y el saldo después de cada movimiento **no se guardan**. Son la suma de los movimientos, así que guardarlos permitiría que dos cifras se contradijeran. Los calculan dos vistas:

- `product_catalog`: cada repuesto con sus existencias, equipos, especificaciones y síntomas.
- `stock_movement_history`: cada movimiento con su saldo.

Con millones de movimientos convendría guardar saldos por periodo. Con este volumen sería complejidad sin beneficio.

`position` sí se guarda: el orden de las especificaciones es una decisión editorial y no se puede deducir.

## Registrar un movimiento

`register_stock_movement(p_sku, p_reason, p_quantity)` es la única forma de cambiar las existencias:

1. Bloquea el repuesto, para que dos compras simultáneas esperen turno.
2. Revisa el motivo y la cantidad. «Inventario inicial» está reservado y se rechaza.
3. Rechaza la operación si las existencias quedarían por debajo de cero o por encima de 100.000.
4. Acepta máximo 60 movimientos por minuto en total, para frenar abusos automáticos.
5. Guarda el movimiento y devuelve el nuevo saldo.

En un conteo físico, la cantidad es el total contado y la función calcula la diferencia.

## Permisos

Todas las tablas tienen seguridad por filas (RLS). El navegador puede leer y ejecutar la función, pero no insertar, editar ni borrar directamente. Las tablas y funciones que se creen después nacen cerradas: hay que darles permiso a propósito.

## Archivos

- `supabase/migrations/`: estructura, vistas, función y permisos, en ese orden.
- `supabase/seed.sql`: 15 repuestos y 40 movimientos de ejemplo.

La base local usa los puertos 57321 (API) y 57322 (PostgreSQL) para convivir con otros proyectos de Supabase.
