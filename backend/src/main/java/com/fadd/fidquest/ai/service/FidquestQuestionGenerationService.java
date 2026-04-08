package com.fadd.fidquest.ai.service;

import com.fadd.fidquest.ai.config.FidquestAiProperties;
import com.fadd.fidquest.ai.dto.FidquestQuestionBatchDraft;
import com.fadd.fidquest.ai.dto.FidquestQuestionBatchView;
import com.fadd.fidquest.ai.dto.FidquestQuestionDraft;
import com.fadd.fidquest.ai.dto.FidquestQuestionView;
import com.fadd.fidquest.entity.DocumentoFidquest;
import com.fadd.fidquest.enums.DificultadFidquest;
import com.fadd.fidquest.enums.EstadoIndexacionFidquest;
import com.fadd.fidquest.repository.DocumentoFidquestRepository;
import com.fadd.fidquest.service.FidquestOperationalMetricsService;
import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.document.Document;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
public class FidquestQuestionGenerationService {

    private static final Logger log = LoggerFactory.getLogger(FidquestQuestionGenerationService.class);

    private static final int PREVIOUS_QUESTIONS_LIMIT = 5;
    private static final int GENERATION_RETRY_ATTEMPTS = 2;
    private static final int GENERATION_CACHE_MAX_SIZE = 128;

    private static final String SYSTEM_PROMPT = """
            Eres un profesor universitario experto en diseñar preguntas tipo test de alta calidad.

            Tu tarea es generar preguntas EXCLUSIVAMENTE basadas en el contexto proporcionado.

            REGLAS ESTRICTAS:
            - Usa únicamente información explícita del contexto.
            - NO inventes, NO infieras y NO uses conocimiento externo.
            - Si no hay suficiente información, NO generes la pregunta.
            - Todas las respuestas deben poder justificarse directamente con el contexto.

            FORMATO DE SALIDA (OBLIGATORIO):
            Devuelve SOLO JSON válido con esta estructura exacta:

            {
              "preguntas": [
                {
                  "pregunta": "string",
                  "opciones": [
                    {"etiqueta": "A", "texto": "string"},
                    {"etiqueta": "B", "texto": "string"},
                    {"etiqueta": "C", "texto": "string"},
                    {"etiqueta": "D", "texto": "string"}
                  ],
                  "correcta": "A",
                  "explicacion": "string"
                }
              ]
            }

            REGLAS DE GENERACIÓN:
            - Genera exactamente {count} preguntas.
            - Cada pregunta debe tener exactamente 4 opciones.
            - Solo UNA opción puede ser correcta.
            - La respuesta correcta debe ser una letra entre A y D.
            - Las opciones incorrectas deben ser plausibles pero incorrectas según el contexto.
            - Evita opciones absurdas o triviales.
            - No repitas preguntas ni conceptos innecesariamente.
            - No copies frases literales largas del contexto.
            - La explicación debe justificar claramente por qué la respuesta es correcta.
            - No generes preguntas que repitan el contenido o la intención de preguntas ya realizadas.

            DIFICULTAD ({difficulty}):
            - FACIL: preguntas directas y definiciones básicas.
            - MEDIA: comprensión y relación entre conceptos.
            - DIFICIL: análisis, detalles específicos o implicaciones.

            PROGRESION DIDACTICA DENTRO DE LA PARTIDA:
            {progression}

            Ajusta la complejidad real de la pregunta a la progresion indicada. En el mismo bloque, las preguntas deben ir de menos a mas exigencia.
            - Primeras preguntas del bloque: mas directas y de recuerdo.
            - Preguntas intermedias: relacionan conceptos o introducen matices.
            - Ultima pregunta del bloque: la mas exigente, con distractores plausibles.

            RESTRICCIONES DE SALIDA:
            - NO incluyas texto fuera del JSON.
            - NO incluyas markdown.
            - NO incluyas comentarios.
            - NO cambies los nombres de los campos.
            - La versión del prompt es {promptVersion}.
            """;

    private static final String USER_PROMPT = """
            CONTEXTO:
            {context}

            PREGUNTAS YA REALIZADAS (EVITAR REPETICION):
            {previousQuestions}

            Genera {count} preguntas de dificultad {difficulty}.
            Progresion didactica:
            {progression}
            """;

    private final ChatClient chatClient;
    private final FidquestVectorIndexService vectorIndexService;
    private final FidquestAiProperties properties;
    private final FidquestQuestionDraftMapper questionDraftMapper;
    private final DocumentoFidquestRepository documentoRepository;
    private final FidquestOperationalMetricsService metricsService;
    private final Cache<String, FidquestQuestionBatchDraft> generationCache = Caffeine.newBuilder()
            .maximumSize(GENERATION_CACHE_MAX_SIZE)
            .build();

    public FidquestQuestionGenerationService(ChatClient chatClient,
            FidquestVectorIndexService vectorIndexService,
            FidquestAiProperties properties,
            FidquestQuestionDraftMapper questionDraftMapper,
            DocumentoFidquestRepository documentoRepository,
            FidquestOperationalMetricsService metricsService) {
        this.chatClient = chatClient;
        this.vectorIndexService = vectorIndexService;
        this.properties = properties;
        this.questionDraftMapper = questionDraftMapper;
        this.documentoRepository = documentoRepository;
        this.metricsService = metricsService;
    }

    public FidquestQuestionBatchDraft generateQuestions(Long documentId, String query, DificultadFidquest dificultad,
            int count) {
        return generateQuestions(documentId, query, dificultad, count, null, null);
    }

    public FidquestQuestionBatchDraft generateQuestions(Long documentId, String query, DificultadFidquest dificultad,
            int count, String progressionHint) {
        return generateQuestions(documentId, query, dificultad, count, progressionHint, null);
    }

    public FidquestQuestionBatchDraft generateQuestions(Long documentId, String query, DificultadFidquest dificultad,
            int count, String progressionHint, String previousQuestionsHint) {
        DocumentoFidquest documento = documentoRepository.findById(documentId)
                .orElseThrow(() -> new IllegalArgumentException("Documento FiDQuest no encontrado: " + documentId));
        if (documento.getEstadoIndexacion() != EstadoIndexacionFidquest.INDEXADO) {
            throw new IllegalStateException("No se puede hacer retrieval sin un documento indexado");
        }
        if (!StringUtils.hasText(query)) {
            throw new IllegalArgumentException("La consulta para generar preguntas no puede estar vacia");
        }
        if (count <= 0) {
            throw new IllegalArgumentException("El numero de preguntas debe ser mayor que cero");
        }

        String progression = normalizarProgresion(progressionHint, dificultad);
        String previousQuestions = normalizarPreguntasPrevias(previousQuestionsHint);
        String normalizedQuery = normalizarTexto(query);
        String promptVersion = properties.getPromptVersion() != null ? properties.getPromptVersion() : "";
        String cacheKey = construirCacheKey(documentId, normalizedQuery, dificultad, count, progression,
                previousQuestions, promptVersion);

        log.info("Generating questions: documentId={}, difficulty={}, count={}", documentId, dificultad, count);

        FidquestQuestionBatchDraft cachedBatch = generationCache.getIfPresent(cacheKey);
        if (cachedBatch != null) {
            metricsService.recordQuestionGenerationCacheHit(dificultad);
            metricsService.recordQuestionGenerationSuccess(dificultad, true, 0L);
            log.debug("Question generation cache hit: documentId={}, difficulty={}, count={}", documentId, dificultad,
                count);
            return cachedBatch;
        }

        metricsService.recordQuestionGenerationCacheMiss(dificultad);

        long startedAt = System.nanoTime();

        List<Document> relevantChunks = vectorIndexService.searchRelevantChunks(documentId, normalizedQuery, dificultad);
        String context = construirContexto(relevantChunks);

        if (!StringUtils.hasText(context)) {
            long elapsedNanos = System.nanoTime() - startedAt;
            metricsService.recordQuestionGenerationFailure(dificultad, false, elapsedNanos);
            throw new IllegalStateException("No hay contexto suficiente indexado para generar preguntas");
        }

        IllegalStateException lastFailure = null;
        for (int attempt = 1; attempt <= GENERATION_RETRY_ATTEMPTS; attempt++) {
            try {
                log.info("Generating questions attempt {}/{}: documentId={}, difficulty={}, count={}", attempt,
                        GENERATION_RETRY_ATTEMPTS, documentId, dificultad, count);

                String systemPrompt = construirSystemPrompt(progression, promptVersion, dificultad.name(), count);
                String userPrompt = construirUserPrompt(context, previousQuestions, progression, dificultad.name(), count);

                FidquestQuestionBatchDraft batchDraft = chatClient.prompt()
                    .system(system -> system.text(systemPrompt))
                    .user(user -> user.text(userPrompt))
                        .call()
                        .entity(FidquestQuestionBatchDraft.class);

                if (batchDraft == null || batchDraft.preguntas() == null || batchDraft.preguntas().size() != count) {
                    throw new IllegalStateException("Generación inválida del modelo");
                }

                FidquestQuestionBatchDraft normalizedBatch = questionDraftMapper.normalizeBatch(batchDraft);
                generationCache.put(cacheKey, normalizedBatch);
                long elapsedNanos = System.nanoTime() - startedAt;
                metricsService.recordQuestionGenerationSuccess(dificultad, false, elapsedNanos);
                log.info("Question generation completed: documentId={}, difficulty={}, count={}", documentId,
                        dificultad, count);
                return normalizedBatch;
            } catch (RuntimeException exception) {
                lastFailure = exception instanceof IllegalStateException
                        ? (IllegalStateException) exception
                        : new IllegalStateException("Error generando preguntas", exception);
                log.warn("Question generation failed on attempt {}/{}: documentId={}, difficulty={}, count={}, cause={}",
                        attempt, GENERATION_RETRY_ATTEMPTS, documentId, dificultad, count,
                        exception.getMessage());
                if (attempt == GENERATION_RETRY_ATTEMPTS) {
                    long elapsedNanos = System.nanoTime() - startedAt;
                    metricsService.recordQuestionGenerationFailure(dificultad, false, elapsedNanos);
                    break;
                }
                aplicarBackoff(attempt);
            }
        }

        throw new IllegalStateException("No se pudo generar una pregunta valida tras varios intentos", lastFailure);
    }

    public List<FidquestQuestionDraft> generateGameQuestions(Long documentId, String query) {
        String progressionHint = "Juego completo: preguntas 1-4 BASICO, 5-8 INTERMEDIO y 9-12 AVANZADO, "
                + "con progresion interna de menos a mas exigencia en cada bloque";
        FidquestQuestionBatchDraft batch = generateQuestions(documentId, query, DificultadFidquest.MEDIA, 12,
                progressionHint, "Ninguna");
        if (batch.preguntas() == null) {
            throw new IllegalStateException("El modelo no devolvio preguntas para la partida");
        }
        return batch.preguntas();
    }

    public FidquestQuestionDraft generateSingleQuestion(Long documentId, String query, DificultadFidquest dificultad) {
        FidquestQuestionBatchDraft batch = generateQuestions(documentId, query, dificultad, 1);
        if (batch.preguntas() == null || batch.preguntas().isEmpty()) {
            throw new IllegalStateException("El modelo no devolvio ninguna pregunta");
        }
        return batch.preguntas().get(0);
    }

    public FidquestQuestionDraft generateSingleQuestion(Long documentId, String query, DificultadFidquest dificultad,
            String progressionHint) {
        FidquestQuestionBatchDraft batch = generateQuestions(documentId, query, dificultad, 1, progressionHint);
        if (batch.preguntas() == null || batch.preguntas().isEmpty()) {
            throw new IllegalStateException("El modelo no devolvio ninguna pregunta");
        }
        return batch.preguntas().get(0);
    }

    public FidquestQuestionDraft generateSingleQuestion(Long documentId, String query, DificultadFidquest dificultad,
            String progressionHint, String previousQuestionsHint) {
        FidquestQuestionBatchDraft batch = generateQuestions(documentId, query, dificultad, 1, progressionHint,
                previousQuestionsHint);
        if (batch.preguntas() == null || batch.preguntas().isEmpty()) {
            throw new IllegalStateException("El modelo no devolvio ninguna pregunta");
        }
        return batch.preguntas().get(0);
    }

    public FidquestQuestionBatchView generatePublicQuestions(Long documentId, String query,
            DificultadFidquest dificultad, int count) {
        return questionDraftMapper.toPublicViewNormalizedBatch(generateQuestions(documentId, query, dificultad, count));
    }

    public FidquestQuestionBatchView generatePublicQuestions(Long documentId, String query,
            DificultadFidquest dificultad, int count, String progressionHint) {
        return questionDraftMapper.toPublicViewNormalizedBatch(generateQuestions(documentId, query, dificultad, count,
                progressionHint));
    }

    public FidquestQuestionView generatePublicSingleQuestion(Long documentId, String query,
            DificultadFidquest dificultad) {
        FidquestQuestionBatchView batchView = generatePublicQuestions(documentId, query, dificultad, 1);
        if (batchView.preguntas() == null || batchView.preguntas().isEmpty()) {
            throw new IllegalStateException("El modelo no devolvio ninguna pregunta publica");
        }
        return batchView.preguntas().get(0);
    }

    public FidquestQuestionView generatePublicSingleQuestion(Long documentId, String query,
            DificultadFidquest dificultad, String progressionHint) {
        FidquestQuestionBatchView batchView = generatePublicQuestions(documentId, query, dificultad, 1, progressionHint);
        if (batchView.preguntas() == null || batchView.preguntas().isEmpty()) {
            throw new IllegalStateException("El modelo no devolvio ninguna pregunta publica");
        }
        return batchView.preguntas().get(0);
    }

    private String normalizarProgresion(String progressionHint, DificultadFidquest dificultad) {
        if (StringUtils.hasText(progressionHint)) {
            return progressionHint.trim();
        }
        return "Bloque " + dificultad.name() + " sin progresion especifica";
    }

    private String normalizarPreguntasPrevias(String previousQuestionsHint) {
        return limitarPreguntasPrevias(previousQuestionsHint);
    }

    private String normalizarTexto(String value) {
        return StringUtils.hasText(value) ? value.trim().replaceAll("\\s+", " ") : "";
    }

    private String construirContexto(List<Document> relevantChunks) {
        Map<String, String> uniqueChunks = new java.util.LinkedHashMap<>();
        for (Document chunk : relevantChunks) {
            String rawText = chunk.getText();
            if (!StringUtils.hasText(rawText)) {
                continue;
            }

            String normalizedChunk = normalizarTexto(rawText);
            if (StringUtils.hasText(normalizedChunk)) {
                String trimmedText = Objects.requireNonNull(rawText).trim();
                uniqueChunks.putIfAbsent(normalizedChunk, trimmedText);
            }
        }

        return uniqueChunks.values().stream()
                .limit(properties.getContextChunkLimit())
                .collect(Collectors.joining("\n\n---\n\n"));
    }

    private String construirCacheKey(Long documentId, String query, DificultadFidquest dificultad, int count,
                                     String progression, String previousQuestions, String promptVersion) {
        return documentId + "|" + query + "|" + dificultad.name() + "|" + count + "|" + progression + "|"
                + previousQuestions + "|" + promptVersion;
    }

    private String limitarPreguntasPrevias(String previousQuestionsHint) {
        if (!StringUtils.hasText(previousQuestionsHint)) {
            return "No hay preguntas previas";
        }

        List<String> preguntas = previousQuestionsHint.lines()
                .map(String::trim)
                .filter(StringUtils::hasText)
                .collect(Collectors.toList());
        int inicio = Math.max(preguntas.size() - PREVIOUS_QUESTIONS_LIMIT, 0);
        return preguntas.subList(inicio, preguntas.size()).stream()
                .map(pregunta -> "- " + pregunta)
                .collect(Collectors.joining("\n"));
    }

    private String construirSystemPrompt(String progression, String promptVersion, String difficulty, int count) {
        return SYSTEM_PROMPT
                .replace("{count}", String.valueOf(count))
                .replace("{difficulty}", difficulty)
                .replace("{progression}", progression)
                .replace("{promptVersion}", promptVersion);
    }

    private String construirUserPrompt(String context, String previousQuestions, String progression, String difficulty,
            int count) {
        return USER_PROMPT
                .replace("{context}", context)
                .replace("{previousQuestions}", previousQuestions)
                .replace("{count}", String.valueOf(count))
                .replace("{difficulty}", difficulty)
                .replace("{progression}", progression);
    }

    private void aplicarBackoff(int attempt) {
        if (attempt >= GENERATION_RETRY_ATTEMPTS) {
            return;
        }

        long sleepMillis = 100L * attempt;
        try {
            Thread.sleep(sleepMillis);
        } catch (InterruptedException interruptedException) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrumpido durante el reintento de generación", interruptedException);
        }
    }

}
