# FiDQuest: pendientes de producción

FiDQuest ya tiene una base funcional: ingestión de PDF, chunking, indexado vectorial, generación de preguntas y salida pública sin exponer la respuesta correcta. Lo que falta ahora no es tanto funcionalidad nueva como robustez operativa.

## Prioridad 1: observabilidad y métricas

**Qué falta**
- Métricas por documento: ingestados, indexados, fallidos, reintentados y pendientes.
- Tiempos de procesamiento: extracción, chunking, persistencia, indexado y generación de preguntas.
- Trazabilidad de fallos: correlación por documento, chunk y partida.
- Panel básico de estado operativo para saber si el sistema está sano.

**Por qué va primero**
- Sin visibilidad, cualquier fallo en PDF, indexado o generación se detecta tarde.
- Es la forma más barata de reducir tiempo de diagnóstico.
- Permite distinguir un error aislado de un problema sistémico.

## Prioridad 2: tests de integración con PDF real

**Qué falta**
- PDFs simples de una página.
- PDFs largos con varias páginas.
- PDFs con tablas, saltos raros y texto repetido.
- Casos reales de extracción con encabezados, columnas o texto mal ordenado.

**Por qué va segundo**
- El chunking unitario ya está cubierto, pero el riesgo real está en la extracción de PDF.
- Un PDF real puede romper lo que en tests sintéticos parece correcto.
- Sirve para fijar criterios estables de calidad antes de tocar más lógica.

## Prioridad 3: outbox completo

**Qué falta**
- Persistir el evento de indexado en base de datos junto al documento.
- Reprocesar eventos pendientes con un worker independiente.
- Confirmar que la intención de indexar no se pierde aunque caiga el proceso.
- Separar de verdad la transacción de negocio del proceso de indexado.

**Por qué va tercero**
- El diseño actual con after-commit + retry es razonable y ya mejora mucho.
- El outbox aporta la garantía fuerte que falta cuando quieres fiabilidad seria.
- Tiene más coste de implementación y operación que métricas o tests.

## Prioridad 4: reconciliación y reindexado automático

**Qué falta**
- Reintento programado de documentos fallidos o incompletos.
- Limpieza y reindexado de chunks huérfanos.
- Verificación periódica de documentos en estado incoherente.
- Herramientas de mantenimiento para reparar la cola de indexado.

**Por qué va cuarto**
- Tiene sentido cuando ya existe observabilidad suficiente para detectar qué reparar.
- Evita que casos raros se queden atascados para siempre.
- Complementa al outbox, pero no lo sustituye.

## Orden recomendado de trabajo

1. Observabilidad y métricas.
2. Tests de integración con PDFs reales.
3. Outbox completo.
4. Reconciliación y reindexado automático.

## Resumen ejecutivo

Si el objetivo es llevar FiDQuest a un nivel producción de verdad, el primer salto útil es ver el sistema con claridad. Después hay que blindar el comportamiento con PDFs reales. El outbox es el paso que convierte una solución bastante buena en una solución más sólida frente a caídas y reintentos.

En su estado actual, FiDQuest está bien encaminado, pero todavía depende demasiado de que el proceso viva, el PDF sea amable y el retry alcance. Ese es el punto exacto donde conviene cerrar la parte operativa.