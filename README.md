# Repueb

Catálogo de repuestos para lavandería industrial, con control de existencias y **Nayita**, una asistente virtual con inteligencia artificial.

Prueba técnica de **Andres Felipe Marin Monsalve** para **Lavanti** (Desarrollador Full Stack Junior).

**App en línea:** [repueb.vercel.app](https://repueb.vercel.app)

![Inicio de la tienda](docs/images/tienda.png)

## Contenido

1. [Qué se pidió y qué se entrega](#qué-se-pidió-y-qué-se-entrega)
2. [Qué puede hacer](#qué-puede-hacer)
3. [Cómo está construido](#cómo-está-construido)
4. [Base de datos](#base-de-datos)
5. [Nayita, la asistente](#nayita-la-asistente)
6. [Seguridad](#seguridad)
7. [Pruebas y calidad](#pruebas-y-calidad)
8. [Ejecutar el proyecto](#ejecutar-el-proyecto)
9. [Decisiones y límites](#decisiones-y-límites)

## Qué se pidió y qué se entrega

| Requisito | Cómo se resolvió | Estado |
| --- | --- | --- |
| Catálogo en Supabase con cerca de 15 productos, búsqueda y filtro por categoría | 15 repuestos en PostgreSQL, con búsqueda, filtros por categoría, equipo, existencias y precio, y páginas de 10 | Listo |
| Ver existencias y simular una salida o un ajuste | Compra en la tienda que descuenta existencias, sin cobro; entradas, salidas y conteos en el panel | Listo |
| Chatbot con Gemini sobre referencias, precios y disponibilidad | Nayita consulta la base antes de responder | Listo |
| Vue.js, TypeScript y Tailwind | Vue 3, TypeScript y Tailwind CSS 4 | Listo |
| Publicación en Vercel | En línea en [repueb.vercel.app](https://repueb.vercel.app) | Listo |

**Además de lo pedido:** panel con resumen y alertas, historial de movimientos, diagnóstico por falla, pruebas automáticas y revisión de seguridad.

## Qué puede hacer

**Visitante:** busca y filtra repuestos, ve su ficha y sus existencias, compra sin pago en línea y conversa con Nayita.

**Administrador:** ve el valor del inventario y las alertas, registra entradas, salidas y conteos físicos, y consulta el historial.

Se cambia de un perfil a otro con el interruptor del encabezado. No hay inicio de sesión, porque la prueba no lo pide.

![Panel de administración](docs/images/panel.png)

## Cómo está construido

```mermaid
flowchart LR
  subgraph Navegador
    UI["App en Vue 3"]
  end
  subgraph Vercel
    API["Función /api/chat"]
  end
  subgraph Supabase
    DB[("PostgreSQL")]
  end
  IA["Gemini"]

  UI -- "lee el catálogo y registra movimientos" --> DB
  UI -- "envía la pregunta" --> API
  API -- "consulta el catálogo" --> DB
  API -- "pide la respuesta" --> IA
```

- **La app habla directo con Supabase.** Sus permisos protegen los datos, así que un servidor intermedio solo repetiría ese trabajo.
- **Gemini pasa por una función de servidor.** Su clave es secreta y no puede llegar al navegador.

### Tecnologías

| Parte | Herramientas |
| --- | --- |
| Interfaz | Vue 3, TypeScript, Vite, Vue Router, Tailwind CSS 4, shadcn-vue, Font Awesome |
| Datos | Supabase (PostgreSQL 17) |
| Inteligencia artificial | API de Gemini, desde una función de Vercel |
| Pruebas | Vitest, Playwright y axe (accesibilidad) |
| Calidad | ESLint, Prettier, GitHub Actions, Semgrep y gitleaks |

### Carpetas

```text
api/                    Función del asistente (se ejecuta en el servidor)
  chat.ts               Entrada: recibe la pregunta y responde
  _assistant/           Orquestador, especialistas, consultas y verificación
src/
  app/                  Rutas, encabezado, pie y panel
  modules/              Una carpeta por tema del negocio
    catalog/            Inicio, catálogo y ficha del repuesto
    inventory/          Resumen, inventario, historial y movimientos
    assistant/          Chat de Nayita
    role/               Interruptor Visitante / Admin
    credits/            Autores de las fotos
  shared/               Componentes, utilidades y configuración comunes
supabase/               Migraciones y datos iniciales
tests/                  unit, api, integration y e2e
docs/                   Documentación detallada
```

### Capas de cada módulo

```mermaid
flowchart LR
  V["Vista"] --> C["Componentes"] --> O["Composable"] --> A["Adaptador"] --> F[("Fuente de datos")]
  O --> S["Servicio"]
```

| Capa | Qué hace | Ejemplo |
| --- | --- | --- |
| Vista | Arma la página | [InventoryView.vue](src/modules/inventory/InventoryView.vue) |
| Componente | Muestra datos y avisa lo que hace el usuario | [MovementDialog.vue](src/modules/inventory/components/MovementDialog.vue) |
| Composable | Guarda el estado y coordina | [useInventory.ts](src/modules/inventory/useInventory.ts) |
| Servicio | Reglas del negocio, sin pantalla ni red | [inventory.service.ts](src/modules/inventory/inventory.service.ts) |
| Adaptador | Lee y escribe en la fuente de datos | [inventory.supabase.adapter.ts](src/modules/inventory/adapters/inventory.supabase.adapter.ts) |

Solo los adaptadores saben de dónde vienen los datos, y ESLint lo vigila. Por eso la misma app funciona con Supabase o con datos de ejemplo, y cambiar de proveedor no toca las pantallas.

Más detalle en [Arquitectura y decisiones](docs/arquitectura.md).

## Base de datos

Son 10 tablas normalizadas, dos vistas para leer y una función para escribir.

- **Las existencias no se guardan: se calculan** sumando los movimientos. Así el saldo y el historial nunca se contradicen.
- **Una sola puerta para cambiarlas:** la función `register_stock_movement`. Valida el motivo y la cantidad, e impide dejar existencias negativas aunque dos personas compren la última unidad al mismo tiempo.

El diagrama completo y el análisis de normalización están en [Base de datos](docs/base-de-datos.md).

## Nayita, la asistente

![Nayita responde precio y existencias](docs/images/asistente.png)

```mermaid
sequenceDiagram
  actor U as Usuario
  participant A as App
  participant F as Función /api/chat
  participant G as Gemini
  participant S as Supabase

  U->>A: ¿Cuánto cuesta el rodamiento 6206?
  A->>F: Pregunta y últimos mensajes
  F->>S: Lee el catálogo
  F->>G: ¿Qué especialista responde?
  G-->>F: Catálogo
  F->>G: Pregunta y consultas permitidas
  G-->>F: Pide buscar el rodamiento
  F->>G: Resultado de la búsqueda
  G-->>F: Respuesta con marcas en lugar de precios
  F->>F: Verifica y escribe los valores reales
  F-->>A: Texto, repuestos y preguntas sugeridas
```

1. Un **orquestador** elige un especialista: catálogo, inventario, diagnóstico o ideas.
2. El especialista consulta el catálogo con funciones de **solo lectura**.
3. El servidor **verifica** la respuesta y escribe los precios. Gemini solo deja una marca, como `{precio:TRA-202}`.
4. Si un dato no está en el catálogo, Nayita debe decirlo en lugar de suponerlo.
5. Si Gemini falla o se agota la cuota gratuita, responde un asistente con **reglas**. Solo las respuestas de Gemini llevan la etiqueta «Respuesta con IA».

Los límites y riesgos están en [Asistente Nayita](docs/asistente.md).

## Seguridad

| Riesgo | Protección |
| --- | --- |
| Cambiar datos saltándose la app | RLS en todas las tablas; el público solo puede leer y ejecutar la función de movimientos |
| Robar la clave de Gemini | Vive en el servidor y nunca llega al navegador |
| Engañar a Nayita con instrucciones | La pregunta viaja como dato y no existe ninguna consulta que escriba |
| Precios inventados por la IA | Los escribe el servidor con datos de la base |
| Abuso automático | 60 movimientos por minuto en total y 8 preguntas por minuto por visitante |
| Ataques desde otras páginas | Cabeceras de seguridad y verificación del origen de cada pregunta |

El interruptor Visitante/Admin **no es una medida de seguridad**: solo cambia de vista. Cualquier visitante puede registrar movimientos válidos. En un producto real, esa función exigiría un usuario autenticado.

## Pruebas y calidad

| Comando | Qué revisa |
| --- | --- |
| `npm test` | Reglas de negocio, adaptadores, formularios y la función del asistente con respuestas simuladas |
| `npm run test:integration` | Base local: permisos, validaciones y compras simultáneas |
| `npm run test:e2e` | Recorridos completos en escritorio y celular, accesibilidad y desbordes |
| `npm run test:coverage` | Cobertura de las pruebas unitarias y de la función |
| `npm run lint` | Estilo y límites entre capas |
| `npm run format:check` | Formato del código. `npm run format` lo corrige |
| `npm run typecheck` | Tipos |

Las pruebas unitarias y de integración siguen el patrón AAA (Arrange, Act, Assert). Las de extremo a extremo siguen GWT (Given, When, Then).

[GitHub Actions](.github/workflows/ci.yml) está configurado para repetir estas revisiones en cada cambio y buscar claves expuestas y dependencias vulnerables.

**Trabajo con agentes de IA.** El proyecto se desarrolló con Claude Code. [CLAUDE.md](CLAUDE.md) contiene las reglas y [.claude/](.claude) define tres roles: quien implementa, quien revisa el código y quien revisa la seguridad.

## Ejecutar el proyecto

### 1. Rápido, sin configurar nada

Necesita Node 22 o superior.

```bash
npm install
npm run dev
```

Usa datos de ejemplo en memoria y el asistente con reglas.

### 2. Con base de datos local

Necesita Docker encendido.

```bash
npm run db:start
cp .env.example .env
npm run dev
```

`db:start` crea la base y carga los datos. La clave de ejemplo `sb_publishable_XXXX` sirve tal como está: la base local no la verifica. `npm run db:reset` la devuelve a su estado inicial.

### 3. Con Gemini

Consiga una [clave gratuita](https://aistudio.google.com/apikey). En `.env`, escríbala en `GEMINI_API_KEY`, ponga `VITE_ASSISTANT=gemini` y reinicie `npm run dev`. Necesita una base de datos, local o en la nube.

### 4. Con Supabase en la nube

Cree un proyecto en [Supabase](https://supabase.com/dashboard) y suba la estructura con los datos:

```bash
npx supabase login
npx supabase link
npx supabase db push --remote --include-seed
```

Después, ponga en `.env` la dirección y la clave pública del proyecto.

### Variables de entorno

| Variable | Para qué sirve |
| --- | --- |
| `VITE_DATA_SOURCE` | `sample` (datos en memoria, valor por defecto) o `supabase` |
| `VITE_SUPABASE_URL` | Dirección del proyecto de Supabase |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Clave pública de Supabase |
| `VITE_ASSISTANT` | `rules` (reglas, valor por defecto) o `gemini` |
| `GEMINI_API_KEY` | Clave **secreta** de Gemini. Solo la lee el servidor |
| `GEMINI_MODEL` | Opcional. Por defecto, `gemini-3.5-flash-lite` |

Las variables `VITE_` llegan al navegador: nunca ponga en ellas una clave secreta.

### 5. Publicar en Vercel

Importe el repositorio en Vercel, elija `production` como rama de publicación y defina las variables de la tabla anterior, con `VITE_DATA_SOURCE=supabase` y `VITE_ASSISTANT=gemini`. Si falta alguna, la publicación se detiene y dice cuál, para que nunca salga en línea con datos de ejemplo. Si usa otro proyecto de Supabase, cambie también su dirección en la política `connect-src` de [vercel.json](vercel.json).

### Para las pruebas

La primera vez, instale el navegador con `npx playwright install chromium`. Las de integración necesitan `npm run db:start` y dejan movimientos en la base local; `npm run db:reset` los borra.

## Decisiones y límites

| Decisión | Motivo |
| --- | --- |
| Vue sin Nuxt ni servidor propio | La app es pequeña; Supabase y una función cubren lo necesario |
| Módulos por tema del negocio | Se puede crecer agregando carpetas, sin mezclar responsabilidades |
| Orquestador con especialistas | Cada uno recibe instrucciones cortas y solo las consultas que necesita |
| Filtros en la dirección de la página | Se puede recargar o compartir una búsqueda sin perderla |
| Reglas como respaldo de la IA | El chat sigue respondiendo aunque Gemini falle |

**Límites conocidos**

- La cuota gratuita de Gemini es limitada. Si alguien la agota, Nayita responde con reglas hasta que se renueve.
- El límite de movimientos es compartido: alguien podría agotarlo y bloquear a los demás por un minuto.
- El panel lee los 5.000 movimientos más recientes y avisa al llegar a ese tope. Los movimientos no se borran: para dejar la demostración como al inicio, `npx supabase db reset --remote` elimina todo y carga los datos iniciales.
- Las categorías y los equipos tienen textos, íconos y fotos propios en el código. Agregar uno nuevo exige cambiar la base y `catalog.types.ts`.
- Los límites del chat se guardan en la memoria de cada instancia de Vercel, así que son aproximados.
- La IA puede equivocarse al redactar. La tarjeta de cada repuesto muestra el precio y las existencias de la base.

## Créditos

Las fotos tienen licencia libre. Sus autores aparecen en la página Créditos de la app y en [credits.data.ts](src/modules/credits/credits.data.ts).
