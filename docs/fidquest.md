[FiDLearn](../README.md) / FiDQuest

# Del PDF a una partida

FiDQuest crea cuestionarios de práctica a partir de documentos de una asignatura. El modelo de embeddings representa los fragmentos de texto para buscar contenido relacionado. El modelo de chat utiliza el contexto recuperado para generar preguntas.

## Prueba guiada

1. Prepara un PDF breve con texto seleccionable y varias definiciones conocidas. Evita documentos con datos personales o exámenes reservados.
2. En `/fidquest`, selecciona la asignatura, adjunta el PDF y, si quieres, indica un título.
3. Espera a que termine el procesamiento. Una carga correcta por sí sola no confirma que el índice esté listo.
4. Genera un cuestionario e inicia la partida. Responde, utiliza un comodín si está disponible y revisa el resultado.
5. Comprueba en el documento que cada respuesta marcada como correcta tiene respaldo y que las alternativas son inequívocas. Revisa las preguntas antes de reutilizarlas en una evaluación.

## Seguimiento técnico

Las rutas son relativas a la base `/api`. El [cliente de FiDQuest](../frontend/src/features/fidquest/api/fidquest.ts) define el contrato de la interfaz.

| Etapa | Petición | Qué comprobar |
| --- | --- | --- |
| Carga | `POST /fidquest/documentos/pdf` | Archivo y asignatura válidos |
| Procesamiento | `GET /fidquest/documentos/{id}` | Estado del documento antes de solicitar preguntas |
| Generación | `POST /fidquest/cuestionarios` | Cuestionario asociado al documento |
| Inicio | `POST /fidquest/partidas/iniciar?cuestionarioId={id}` | Identificador de la partida |
| Consulta | `GET /fidquest/partidas/{id}` | Estado actual de la partida |

## Si algo falla

- **PDF sin contenido útil.** Prueba a seleccionar y copiar un párrafo. Si es una imagen escaneada, aplica reconocimiento de texto antes de subirla.
- **Modelo ausente.** Ejecuta `ollama list` y compara la salida con [el perfil activo](../backend/src/main/resources/application-ollama.properties). Por defecto se usan `llama3.1:8b` y `mxbai-embed-large`.
- **Error de dimensiones.** La configuración actual usa 1024 dimensiones, distancia coseno e índice HNSW en `public.vector_store`. Si cambias de modelo, verifica la dimensión y prepara una reindexación en una base de pruebas. No mezcles vectores de modelos distintos.
- **No se guarda el archivo.** Comprueba permisos de escritura en `FIDQUEST_INGESTION_STORAGE_DIR`. Para material privado usa una ubicación fuera de las rutas servidas al público.

[Configuración local](instalacion.md) · [Pantalla de FiDQuest](../frontend/src/features/fidquest/pages/FidquestPage.tsx)
