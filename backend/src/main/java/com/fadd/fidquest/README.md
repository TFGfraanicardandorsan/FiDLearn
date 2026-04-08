# FiDQuest: pendientes de producción

FiDQuest ya tiene una base funcional: ingestión de PDF, chunking, indexado vectorial, generación de preguntas y salida pública sin exponer la respuesta correcta. Lo que falta ahora no es tanto funcionalidad nueva como robustez operativa.

## Hitos ya cerrados

- Prompt de generación con contexto previo de preguntas ya realizadas para reducir repeticiones.
- Límite de historial previo a las últimas 5 preguntas para evitar explosión de contexto.
- Retrieval acotado por `documentId` y consulta limpia, sin mezclar progresión pedagógica.
- Caché de generación en memoria con clave legible y versionada por documento, dificultad, bloque y prompt.
- Reintentos automáticos con backoff y logging estructurado del flujo de generación.
- Deduplicación simple de chunks antes de construir el contexto del LLM.
- Prewarm asíncrono del backend al completar el indexado de documentos con cuestionarios activos.
- Observabilidad operativa con Actuator/Micrometer y métricas de generación, prewarm e indexado.

## Aún faltan para producción

- Mover la caché de generación a Redis o a una caché distribuida si vas a escalar con varias instancias.
- Si ya existieran datos, revisar la migración de preguntas al nivel de partida y la limpieza de registros antiguos.

## Prioridad 1: tests de integración con PDF real

**Qué falta**
- PDFs simples de una página.
- PDFs largos con varias páginas.
- PDFs con tablas, saltos raros y texto repetido.
- Casos reales de extracción con encabezados, columnas o texto mal ordenado.

**Por qué va primero**
- El chunking unitario ya está cubierto, pero el riesgo real está en la extracción de PDF.
- Un PDF real puede romper lo que en tests sintéticos parece correcto.
- Sirve para fijar criterios estables de calidad antes de tocar más lógica.

## Prioridad 2: outbox completo

**Qué falta**
- Persistir el evento de indexado en base de datos junto al documento.
- Reprocesar eventos pendientes con un worker independiente.
- Confirmar que la intención de indexar no se pierde aunque caiga el proceso.
- Separar de verdad la transacción de negocio del proceso de indexado.

**Por qué va segundo**
- El diseño actual con after-commit + retry es razonable y ya mejora mucho.
- El outbox aporta la garantía fuerte que falta cuando quieres fiabilidad seria.
- Tiene más coste de implementación y operación que métricas o tests.

## Prioridad 3: reconciliación y reindexado automático

**Qué falta**
- Reintento programado de documentos fallidos o incompletos.
- Limpieza y reindexado de chunks huérfanos.
- Verificación periódica de documentos en estado incoherente.
- Herramientas de mantenimiento para reparar la cola de indexado.

**Por qué va tercero**
- Tiene sentido cuando ya existe observabilidad suficiente para detectar qué reparar.
- Evita que casos raros se queden atascados para siempre.
- Complementa al outbox, pero no lo sustituye.

## Orden recomendado de trabajo

1. Tests de integración con PDFs reales.
2. Outbox completo.
3. Reconciliación y reindexado automático.

## Resumen ejecutivo

FiDQuest ya cerró la parte más visible del flujo AI: generación, prewarm y métricas operativas. Lo que sigue por delante es más de fiabilidad y escalado que de funcionalidad. El siguiente salto útil es blindar el comportamiento con PDFs reales. El outbox es el paso que convierte una solución bastante buena en una solución más sólida frente a caídas y reintentos.

En su estado actual, FiDQuest está bien encaminado, pero todavía depende demasiado de que el proceso viva, el PDF sea amable y el retry alcance. Ese es el punto exacto donde conviene cerrar la parte operativa.

## Roadmap ejecutivo pendiente

### Corto plazo

1. Mover la caché de generación a Redis o a una caché distribuida para que la reutilización funcione bien con varias instancias.
2. Añadir un fallback más explícito cuando el modelo devuelva una salida inválida tras los reintentos.

### Medio plazo

1. Si hace falta operación avanzada, añadir alertas y dashboards sobre las métricas ya expuestas por Actuator.

### Siguiente iteración

1. Valorar una política semántica para `previousQuestions` basada en conceptos clave o embeddings, no solo en texto plano.

---

# 🧠 Qué necesitas realmente del modelo

Para tu sistema NO buscas:

* creatividad extrema ❌
* conversación ❌

Buscas:

* seguir instrucciones estrictas (JSON) ✅
* no inventar (clave en RAG) ✅
* buena comprensión de texto técnico ✅
* latencia razonable ✅

---

# 🟢 Mejores modelos en Ollama (gratis) para tu caso

## 🔥 1. `llama3` (Meta) → EL MEJOR EQUILIBRIO

**Recomendación principal**

* Modelo: `llama3:8b` o `llama3:instruct`
* Tamaño: medio
* Calidad: alta
* Español: bueno

✔️ Pros:

* muy buen seguimiento de instrucciones
* bastante fiable en JSON
* buen razonamiento para preguntas tipo test
* estable

❗ Contras:

* algo más pesado que otros

👉 **Úsalo como baseline**

---

## ⚡ 2. `mistral` (Mistral 7B)

**Más rápido, un poco menos preciso**

* Modelo: `mistral:7b-instruct`

✔️ Pros:

* rápido
* bajo consumo
* buena calidad general

❗ Contras:

* a veces se inventa más que Llama3
* peor siguiendo formato estricto

👉 Ideal si priorizas **latencia**

---

## 🎯 3. `phi3` (Microsoft)

**Muy eficiente (sorprendentemente bueno)**

* Modelo: `phi3:mini` o `phi3:medium`

✔️ Pros:

* muy rápido
* poco consumo
* buen seguimiento de instrucciones

❗ Contras:

* menos robusto en contextos largos
* puede fallar más en razonamiento complejo

👉 Muy buena opción para **alta concurrencia**

---

## 🧪 4. `gemma` (Google)

* Modelo: `gemma:7b` / `gemma:2b`

✔️ Pros:

* rápido
* limpio en outputs

❗ Contras:

* peor en español que Llama3
* menos consistente en tareas complejas

---

# 🏆 Recomendación clara para TU sistema

## 🥇 Setup recomendado

👉 **Producción equilibrada:**

```bash
llama3:8b
```

👉 **Si necesitas más rendimiento:**

```bash
phi3:mini
```

👉 **Si quieres ultra rápido (sacrificando calidad):**

```bash
mistral:7b
```

---

# ⚖️ Comparativa directa (para decidir rápido)

| Modelo     | Calidad | Velocidad | JSON   | Español | Recomendación |
| ---------- | ------- | --------- | ------ | ------- | ------------- |
| llama3:8b  | 🔥🔥🔥  | 🔥🔥      | 🔥🔥🔥 | 🔥🔥🔥  | ⭐ principal   |
| mistral:7b | 🔥🔥    | 🔥🔥🔥    | 🔥🔥   | 🔥🔥    | velocidad     |
| phi3:mini  | 🔥🔥    | 🔥🔥🔥🔥  | 🔥🔥🔥 | 🔥🔥    | escalabilidad |
| gemma:7b   | 🔥🔥    | 🔥🔥      | 🔥🔥   | 🔥      | secundaria    |

---
> [!IMPORTANT]
# ⚠️ Muy importante para tu caso

Independientemente del modelo:

## 🔒 Fuerza el JSON siempre

Ya lo haces bien, pero con modelos locales añade:

👉 Temperatura baja:

```json
temperature: 0.2
```

👉 Y si puedes:

```json
format: json
```

---

# 🧠 Insight clave (muy importante)

Para tu sistema:

> Es mejor un modelo ligeramente peor + buena arquitectura
> que el mejor modelo + mala arquitectura

Ejemplo:

* `phi3` + batch + cache → 🔥
* `llama3` sin optimizar → 💥

---

# 💡 Recomendación final (muy práctica)

Empieza así:

1. Prueba con:

   ```bash
   llama3:8b
   ```

2. Mide:

   * tiempo por pregunta
   * tasa de errores JSON

3. Si necesitas escalar:
   → cambia a `phi3:mini`
