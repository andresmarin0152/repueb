# Asistente Nayita

## Qué puede hacer

| El usuario quiere | Ejemplo | Especialista |
| --- | --- | --- |
| Conocer una referencia | «¿Para qué sirve SEC-501?» | Catálogo |
| Saber precio y disponibilidad | «Precio del rodamiento 6206» | Catálogo |
| Encontrar un reemplazo con existencias | «Alternativas a TRA-204» | Catálogo |
| Saber qué está agotado o por agotarse | «¿Qué tiene stock bajo?» | Inventario |
| Encontrar el repuesto según la falla | «La lavadora no drena» | Diagnóstico |
| Recibir ideas de mantenimiento | «Deme ideas de mantenimiento» | Ideas |

Cada respuesta enlaza los repuestos y propone preguntas para continuar, según lo conversado. Nunca propone algo que ya se preguntó y prefiere ideas que no haya mostrado. Las ideas del inicio cambian en cada visita.

## Qué no hace

- No cambia existencias ni registra compras: solo consulta.
- No guarda las conversaciones.
- No responde con conocimiento general: si un dato no está en el catálogo, debe decirlo.
- No habla de temas ajenos a los repuestos y su mantenimiento.

## Cómo funciona

```text
Chat → /api/chat → Orquestador → un especialista ⇄ consultas al catálogo → verificación → respuesta
```

1. El **orquestador** lee la pregunta y elige un solo especialista.
2. El **especialista** pide los datos que necesita mediante consultas de solo lectura. Cada uno tiene únicamente las suyas.
3. La función **verifica** la respuesta y escribe los precios y las existencias. Gemini solo deja una marca, como `{precio:TRA-202}`. Si la respuesta no pasa, le pide corregirla.

Cada pregunta usa entre 2 y 5 llamadas a Gemini. Si Google está saturado, no queda cuota o se corta la red, cada llamada se reintenta hasta 3 veces y alterna con un segundo modelo gratuito. Una pregunta nunca pasa de 8 llamadas en total.

| Archivo en `api/` | Responsabilidad |
| --- | --- |
| `chat.ts` | Recibe la petición y devuelve la respuesta |
| `_assistant/guard.ts` | Origen, tamaño y límite de preguntas |
| `_assistant/orchestrator.ts` | Elige el especialista y coordina |
| `_assistant/answer.ts` | Verifica la respuesta y escribe precios y existencias |
| `_assistant/specialists.ts` | Instrucciones y consultas de cada especialista |
| `_assistant/tools.ts` | Consultas al catálogo |
| `_assistant/gemini.ts` | Comunicación con la API de Gemini |
| `_assistant/catalog.ts` | Lectura del catálogo en Supabase |
| `_assistant/retry.ts` | Reintentos ante cortes y saturación |
| `_assistant/error.ts` | Errores que se pueden registrar sin exponer datos |
| `_assistant/contract.ts` | Tipos, límites y validación que comparten la función y la interfaz |

## Cuándo responden las reglas

La app conserva un asistente con reglas, sin inteligencia artificial. Responde cuando:

- `VITE_ASSISTANT` no es `gemini`.
- Gemini falla, tarda demasiado, agota la cuota o entrega una respuesta que no pasa la verificación.

Las respuestas de Gemini llevan la etiqueta «Respuesta con IA».

## Seguridad

- **Clave:** vive en la función y nunca llega al navegador.
- **Instrucciones maliciosas:** la pregunta y los datos del catálogo se envían como datos, separados de las reglas. Aunque alguien lograra engañar al modelo, no existe ninguna consulta que escriba.
- **Datos inventados:** la respuesta se rechaza si escribe dinero por su cuenta, cifras mayores de 999 que no estén en el catálogo, referencias que ninguna consulta devolvió, enlaces o teléfonos. Las sugerencias pasan la misma verificación.
- **Abuso:** 300 caracteres por pregunta, 8 preguntas válidas por minuto por visitante, 40 en total y 25 segundos de espera.
- **Errores:** el navegador solo recibe un código. El registro del servidor no incluye la pregunta ni la clave.

### Riesgos aceptados

- Los límites por minuto viven en la memoria de cada instancia de Vercel, así que son aproximados. Con varias direcciones, alguien podría agotar el límite común o la cuota diaria de Gemini y dejar a todos sin IA por un tiempo. Mientras tanto responden las reglas, y la clave gratuita, sin facturación, evita cobros. En un producto real se agregaría una regla de límite en el firewall de Vercel.
- La verificación reduce los datos inventados, pero no juzga los consejos, no comprueba que Gemini reconozca siempre lo que no sabe, ni reconoce todas las formas de escribir una cifra, una referencia o un enlace. La tarjeta de cada repuesto muestra siempre el precio y las existencias de la base.
- En el plan gratuito, [Google puede usar las preguntas y los últimos mensajes](https://ai.google.dev/gemini-api/terms) para mejorar sus productos. Por eso el chat pide no escribir datos personales.
