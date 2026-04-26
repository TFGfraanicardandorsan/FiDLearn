# Diferencia entre ramas de FiDQuest

Este documento compara las ramas `24-desarrollo-de-fidquest` y `fidquest2` solo en el modulo FiDQuest. El objetivo es justificar que cambia entre ambas y por que `fidquest2` es la mejor candidata para quedarse como version final del motor, sin perder calidad respecto a la base ya construida.

## Resumen ejecutivo

`24-desarrollo-de-fidquest` es la base funcional. Aporta el flujo principal de juego, la generacion de preguntas, el chunking, el indexado vectorial y la partida persistida.

`fidquest2` conserva esa base, pero mueve parte del trabajo critico desde el prompt hacia codigo determinista en Java. Eso reduce fragilidad, baja el coste de contexto, mejora la reutilizacion del retrieval y hace el sistema mas facil de mantener.

La conclusion tecnica es sencilla:

- `24-desarrollo-de-fidquest` es una buena base.
- `fidquest2` es una evolucion mas madura, mas eficiente y mas robusta.
- Si hay que elegir una rama para continuar el desarrollo, `fidquest2` es la mejor opcion.

## Criterios de comparacion

Para decidir que rama es mejor, he valorado estas variables:

- Eficiencia: menos trabajo repetido, menos coste de prompt y menos retrieval duplicado.
- Robustez: menos dependencia de que el modelo devuelva un formato perfecto.
- Calidad: mantener preguntas validas, pedagogicas y coherentes.
- Mantenibilidad: codigo mas claro, mas trazable y mas facil de evolucionar.
- Escalabilidad: comportamiento mejor cuando la carga crece o el LLM responde peor.

## Diferencias clave

### 1. Formato de salida de las preguntas

En `24-desarrollo-de-fidquest`, la estrategia dependia mas de pedirle al modelo un formato muy concreto. Eso era funcional, pero mas fragil, porque cualquier desviacion del formato afectaba a la generacion.

En `fidquest2`, el prompt se simplifica y el parseo se traslada a Java. El modelo puede devolver JSON o texto estructurado, y el sistema lo normaliza con [FidquestQuestionResponseParser](backend/src/main/java/com/fadd/fidquest/ai/service/FidquestQuestionResponseParser.java).

La logica de generacion queda mas tolerante a fallos en [FidquestQuestionGenerationService](backend/src/main/java/com/fadd/fidquest/ai/service/FidquestQuestionGenerationService.java#L43), mientras que la normalizacion fuerte se hace en [FidquestQuestionDraftMapper](backend/src/main/java/com/fadd/fidquest/ai/service/FidquestQuestionDraftMapper.java).

**Por que `fidquest2` es mejor:**

- Reduce dependencias de formato estricto en el prompt.
- Tolera mejor salidas heterogeneas del modelo.
- Evita que un pequeño error de formato rompa toda la partida.
- Hace el comportamiento mas predecible y testeable.

### 2. Reutilizacion del contexto de juego

`fidquest2` introduce una cache especifica de contexto de juego en [FidquestQuestionGenerationService](backend/src/main/java/com/fadd/fidquest/ai/service/FidquestQuestionGenerationService.java#L93) y un metodo dedicado para resolverlo en [FidquestQuestionGenerationService](backend/src/main/java/com/fadd/fidquest/ai/service/FidquestQuestionGenerationService.java#L372).

Ademas, la partida precalcula ese contexto una sola vez en [PartidaFidquestService](backend/src/main/java/com/fadd/fidquest/service/PartidaFidquestService.java#L244) y lo reutiliza en la generacion de bloques en [PartidaFidquestService](backend/src/main/java/com/fadd/fidquest/service/PartidaFidquestService.java#L256).

En `24-desarrollo-de-fidquest`, el retrieval era mas directo y menos compartido entre pasos, asi que habia mas trabajo repetido.

**Por que `fidquest2` es mejor:**

- Evita recalcular retrieval y contexto en cada bloque.
- Baja el coste de tokens y el coste de llamadas al vector store.
- Hace la generacion mas rapida cuando una partida necesita varias preguntas.
- Mejora la coherencia porque todo el bloque comparte el mismo contexto base.

### 3. Menor carga de prompt

`fidquest2` reduce el historial previo de preguntas a 3, en [PartidaFidquestService](backend/src/main/java/com/fadd/fidquest/service/PartidaFidquestService.java#L50), y simplifica las instrucciones del prompt en [FidquestQuestionGenerationService](backend/src/main/java/com/fadd/fidquest/ai/service/FidquestQuestionGenerationService.java#L43).

En la rama anterior el prompt era mas pesado y mas orientado a pedirle al modelo que resolviera demasiadas decisiones de formato.

**Por que `fidquest2` es mejor:**

- Menos tokens de entrada.
- Menor latencia de respuesta.
- Menos ruido para el modelo.
- Mayor foco en la calidad del contenido y no en el formato.

### 4. Mantenimiento de calidad sin depender del prompt

La mejora importante de `fidquest2` no es solo que vaya mas rapido. Tambien mantiene la calidad con validaciones mas duras en Java:

- [FidquestQuestionDraftMapper](backend/src/main/java/com/fadd/fidquest/ai/service/FidquestQuestionDraftMapper.java) obliga a que cada pregunta tenga 4 opciones validas.
- La respuesta correcta se normaliza a A, B, C o D.
- El parser acepta JSON o texto y descarta respuestas incompletas.

Eso significa que la calidad no depende de que el prompt salga perfecto, sino de una capa de control determinista que refuerza al modelo.

**Por que `fidquest2` es mejor:**

- Conserva la calidad de las preguntas.
- Rechaza mejor las salidas invalidas.
- Hace mas dificil que una respuesta mala se cuele como valida.
- Permite evolucionar el prompt sin romper tanto el sistema.

### 5. Indexado mas resiliente

`fidquest2` mejora el tratamiento de estados de indexado en [EstadoIndexacionFidquest](backend/src/main/java/com/fadd/fidquest/enums/EstadoIndexacionFidquest.java) y en [FidquestDocumentIndexingService](backend/src/main/java/com/fadd/fidquest/ai/service/FidquestDocumentIndexingService.java#L26).

La clave es que ahora existe `INDEXADO_CON_ERRORES`, y el sistema puede conservar parte del trabajo si algunos chunks fallan, en vez de tratarlo todo como un fracaso absoluto.

**Por que `fidquest2` es mejor:**

- No pierde valor parcial cuando una parte del indexado funciona.
- Reduce la probabilidad de tener que repetir todo el proceso.
- Hace mas util el trabajo ya completado.
- Mejora la experiencia cuando un PDF es irregular o da problemas puntuales.

### 6. Observabilidad y diagnostico

`fidquest2` añade telemetria especifica para embeddings en [FidquestEmbeddingModelTelemetry](backend/src/main/java/com/fadd/fidquest/ai/config/FidquestEmbeddingModelTelemetry.java) y la conecta en [FidquestAiConfig](backend/src/main/java/com/fadd/fidquest/ai/config/FidquestAiConfig.java#L56).

Tambien hay mas informacion sobre tiempo de chunking, ingestion, retrieval y prewarm en:

- [FidquestPdfChunker](backend/src/main/java/com/fadd/fidquest/ai/service/FidquestPdfChunker.java#L53)
- [FidquestDocumentIngestionService](backend/src/main/java/com/fadd/fidquest/ai/service/FidquestDocumentIngestionService.java)
- [FidquestVectorIndexService](backend/src/main/java/com/fadd/fidquest/ai/service/FidquestVectorIndexService.java)
- [FidquestQuestionPrewarmService](backend/src/main/java/com/fadd/fidquest/ai/service/FidquestQuestionPrewarmService.java)

En `24-desarrollo-de-fidquest` habia una base funcional, pero menos instrumentada.

**Por que `fidquest2` es mejor:**

- Permite medir donde se va el tiempo.
- Facilita detectar cuellos de botella.
- Hace mas sencillo justificar optimizaciones futuras.
- Mejora el soporte y el mantenimiento.

### 7. Mejor soporte para el flujo de preguntas

La rama `fidquest2` no solo cambia el prompt. Tambien mejora como se organizan las preguntas dentro de la partida:

- Se precalcula el contexto una vez.
- Se reutiliza en cada bloque.
- Se limitan mejor las preguntas previas.
- Se evita repetir preguntas ya aceptadas.

Esto se ve en [PartidaFidquestService](backend/src/main/java/com/fadd/fidquest/service/PartidaFidquestService.java) y en [FidquestQuestionGenerationService](backend/src/main/java/com/fadd/fidquest/ai/service/FidquestQuestionGenerationService.java).

**Por que `fidquest2` es mejor:**

- Menos duplicacion de trabajo.
- Menos repeticiones en la salida.
- Mejor progresion de dificultad.
- Partidas mas coherentes y consistentes.

## Que aporta realmente `24-desarrollo-de-fidquest`

No conviene presentar `24-desarrollo-de-fidquest` como una rama mala. De hecho, fue la que dejo la base importante:

- Flujo inicial de FiDQuest.
- Generacion de preguntas con IA.
- Chunking y vector store.
- Partida persistida.
- Estructura pedagogica de base.

Sin esa rama, `fidquest2` no existiria.

El problema es que `24-desarrollo-de-fidquest` seguia apoyandose demasiado en el prompt y en el formato exacto del modelo. Eso es valido para un prototipo, pero no es la forma mas solida de cerrar el sistema.

## Por que `fidquest2` es la mejor rama

`fidquest2` gana por tres motivos principales:

1. **Es mas eficiente**
   - Reutiliza contexto.
   - Reduce carga de prompt.
   - Evita trabajos repetidos.

2. **Es mas robusta**
   - No depende tanto de un JSON perfecto salido del modelo.
   - Tolera mejor formatos distintos.
   - Gestiona mejor estados parciales.

3. **Mantiene la calidad**
   - Las validaciones de Java siguen imponiendo estructura y coherencia.
   - El parser y el mapper protegen el resultado final.
   - La progresion didactica sigue intacta.

## Limitaciones que todavia quedan

Aunque `fidquest2` es la mejor rama tecnica, aun no convierte FiDQuest en un sistema universitario completo por si solo. Siguen faltando piezas de producto como:

- revision docente de preguntas,
- trazabilidad pedagogica completa,
- analitica de aprendizaje,
- mas control sobre comodines y evaluacion,
- y una UX mas cerrada para aula real.

Eso no invalida `fidquest2`. Simplemente significa que es la mejor version del motor, pero aun puede crecer como producto educativo.

## Conclusion final

Si el criterio es escoger la mejor rama para continuar el proyecto, la respuesta es `fidquest2`.

- Conserva la base funcional de `24-desarrollo-de-fidquest`.
- Reduce la dependencia del prompt para el formato.
- Hace el sistema mas rapido en la parte costosa.
- Mejora la tolerancia a errores del modelo.
- Hace mas facil mantener y evolucionar FiDQuest.

En resumen: `24-desarrollo-de-fidquest` fue la base; `fidquest2` es la version mas madura, eficiente y defendible como rama principal del modulo FiDQuest.
