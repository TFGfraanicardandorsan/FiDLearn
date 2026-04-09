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
import org.springframework.ai.chat.metadata.Usage;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.ai.document.Document;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.Duration;
import java.util.List;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class FidquestQuestionGenerationService {

    private static final Logger log = LoggerFactory.getLogger(FidquestQuestionGenerationService.class);

    private static final int PREVIOUS_QUESTIONS_LIMIT = 3;
    private static final int GENERATION_RETRY_ATTEMPTS = 2;
    private static final int GENERATION_CACHE_MAX_SIZE = 128;
    private static final int GAME_CONTEXT_CACHE_MAX_SIZE = 64;

    private static final String SYSTEM_PROMPT = """
            Eres un profesor universitario. Genera preguntas tipo test SOLO con el contexto dado.

            Reglas:
            - Usa solo información explícita del contexto.
            - No inventes ni uses conocimiento externo.
            - Si el contexto no permite una pregunta fiable, omítela.
            - Genera hasta {count} preguntas.
            - Cada pregunta debe tener 4 opciones plausibles, una sola correcta.
            - La correcta debe ser A, B, C o D.
            - Evita repeticiones y frases literales largas.
            - La explicacion es opcional si no añade valor.

            Dificultad: {difficulty}.
            Progresion didactica del bloque:
            {progression}

            Formato de salida:
            - Un bloque por pregunta, separado por una linea con ---.
            - Cada bloque debe tener exactamente estas lineas:
              PREGUNTA: ...
              A: ...
              B: ...
              C: ...
              D: ...
              CORRECTA: A|B|C|D
              EXPLICACION: ...
            - No añadas markdown, listas ni texto extra.
            - Java normalizara el resultado final.
            """;

    private static final String USER_PROMPT = """
            CONTEXTO RELEVANTE:
            {context}

            PREGUNTAS YA REALIZADAS:
            {previousQuestions}

            Genera {count} preguntas de dificultad {difficulty}.
            Si no llegas al total, devuelve solo las que puedas justificar.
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
    private final Cache<String, String> gameContextCache = Caffeine.newBuilder()
            .maximumSize(GAME_CONTEXT_CACHE_MAX_SIZE)
            .build();
    private final FidquestQuestionResponseParser questionResponseParser;

    public FidquestQuestionGenerationService(ChatClient chatClient,
            FidquestVectorIndexService vectorIndexService,
            FidquestAiProperties properties,
            FidquestQuestionDraftMapper questionDraftMapper,
            FidquestQuestionResponseParser questionResponseParser,
            DocumentoFidquestRepository documentoRepository,
            FidquestOperationalMetricsService metricsService) {
        this.chatClient = chatClient;
        this.vectorIndexService = vectorIndexService;
        this.properties = properties;
        this.questionDraftMapper = questionDraftMapper;
        this.questionResponseParser = questionResponseParser;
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
        return generateQuestions(documentId, query, dificultad, count, progressionHint, previousQuestionsHint, null);
    }

    public FidquestQuestionBatchDraft generateQuestions(Long documentId, String query, DificultadFidquest dificultad,
            int count, String progressionHint, String previousQuestionsHint, String precomputedContext) {
        DocumentoFidquest documento = documentoRepository.findById(documentId)
                .orElseThrow(() -> new IllegalArgumentException("Documento FiDQuest no encontrado: " + documentId));
        if (!puedeGenerarPreguntas(documento.getEstadoIndexacion())) {
            throw new IllegalStateException("No se puede hacer retrieval sin un documento indexado o parcialmente indexado");
        }
        if (!StringUtils.hasText(query)) {
            throw new IllegalArgumentException("La consulta para generar preguntas no puede estar vacia");
        }
        if (count <= 0) {
            throw new IllegalArgumentException("El numero de preguntas debe ser mayor que cero");
        }

        String progression = normalizarProgresion(progressionHint, dificultad);
        String normalizedQuery = normalizarTexto(query);
        String promptVersion = properties.getPromptVersion() != null ? properties.getPromptVersion() : "";
        String cacheKey = construirCacheKey(documentId, normalizedQuery, dificultad, count, progression,
            normalizarPreguntasPrevias(previousQuestionsHint), promptVersion);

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
        List<FidquestQuestionDraft> acceptedQuestions = new java.util.ArrayList<>();
        Set<String> acceptedQuestionKeys = new LinkedHashSet<>();
        IllegalStateException lastFailure = null;

        String context = StringUtils.hasText(precomputedContext)
                ? precomputedContext
                : resolveGameContext(documentId, normalizedQuery);

        if (!StringUtils.hasText(context)) {
            long elapsedNanos = System.nanoTime() - startedAt;
            metricsService.recordQuestionGenerationFailure(dificultad, false, elapsedNanos);
            throw new IllegalStateException("No hay contexto suficiente indexado para generar preguntas");
        }

        for (int attempt = 1; attempt <= GENERATION_RETRY_ATTEMPTS; attempt++) {
            int remainingQuestions = count - acceptedQuestions.size();
            if (remainingQuestions <= 0) {
                break;
            }

            try {
                log.info("Generating questions attempt {}/{}: documentId={}, difficulty={}, count={}", attempt,
                        GENERATION_RETRY_ATTEMPTS, documentId, dificultad, remainingQuestions);

                String previousQuestions = combinarPreguntasPrevias(previousQuestionsHint, acceptedQuestions);
                String systemPrompt = construirSystemPrompt(progression, promptVersion, dificultad.name(), remainingQuestions);
                String userPrompt = construirUserPrompt(context, previousQuestions, progression, dificultad.name(), remainingQuestions);

                ChatResponse chatResponse = chatClient.prompt()
                    .system(system -> system.text(systemPrompt))
                    .user(user -> user.text(userPrompt))
                        .call()
                    .chatResponse();

                logOllamaUsage(documentId, dificultad, remainingQuestions, chatResponse, startedAt);

                String rawResponse = extraerTextoRespuesta(chatResponse);

                FidquestQuestionBatchDraft parsedBatch = questionResponseParser.parseBatch(rawResponse);
                FidquestQuestionBatchDraft normalizedBatch = questionDraftMapper.normalizeBatch(parsedBatch);

                for (FidquestQuestionDraft questionDraft : normalizedBatch.preguntas()) {
                    String questionKey = normalizarTexto(questionDraft.pregunta());
                    if (!StringUtils.hasText(questionKey) || acceptedQuestionKeys.contains(questionKey)) {
                        continue;
                    }

                    acceptedQuestionKeys.add(questionKey);
                    acceptedQuestions.add(questionDraft);
                    if (acceptedQuestions.size() >= count) {
                        break;
                    }
                }

                if (acceptedQuestions.size() >= count) {
                    break;
                }

                log.warn("Question generation returned partial batch: documentId={}, difficulty={}, requested={}, accepted={}",
                        documentId, dificultad, count, acceptedQuestions.size());
            } catch (RuntimeException exception) {
                lastFailure = exception instanceof IllegalStateException
                        ? (IllegalStateException) exception
                        : new IllegalStateException("Error generando preguntas", exception);
                log.warn("Question generation failed on attempt {}/{}: documentId={}, difficulty={}, count={}, cause={}",
                        attempt, GENERATION_RETRY_ATTEMPTS, documentId, dificultad, remainingQuestions,
                        exception.getMessage());
                if (attempt == GENERATION_RETRY_ATTEMPTS) {
                    break;
                }
                aplicarBackoff(attempt);
            }
        }

        if (acceptedQuestions.isEmpty()) {
            long elapsedNanos = System.nanoTime() - startedAt;
            metricsService.recordQuestionGenerationFailure(dificultad, false, elapsedNanos);
            throw new IllegalStateException("No se pudo generar una pregunta valida tras varios intentos", lastFailure);
        }

        FidquestQuestionBatchDraft resultBatch = new FidquestQuestionBatchDraft(List.copyOf(acceptedQuestions));
        long elapsedNanos = System.nanoTime() - startedAt;
        metricsService.recordQuestionGenerationSuccess(dificultad, false, elapsedNanos);

        if (acceptedQuestions.size() == count) {
            generationCache.put(cacheKey, resultBatch);
            log.info("Question generation completed: documentId={}, difficulty={}, count={}", documentId,
                    dificultad, count);
        } else {
            log.warn("Question generation completed partially: documentId={}, difficulty={}, requested={}, generated={}",
                    documentId, dificultad, count, acceptedQuestions.size());
        }

        return resultBatch;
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
        if (!StringUtils.hasText(previousQuestionsHint)) {
            return "No hay preguntas previas";
        }

        String trimmed = previousQuestionsHint.trim();
        if ("ninguna".equalsIgnoreCase(trimmed) || "no hay preguntas previas".equalsIgnoreCase(trimmed)) {
            return "No hay preguntas previas";
        }

        return limitarPreguntasPrevias(trimmed);
    }

    private String combinarPreguntasPrevias(String previousQuestionsHint, List<FidquestQuestionDraft> acceptedQuestions) {
        List<String> preguntasPrevias = new java.util.ArrayList<>();
        if (StringUtils.hasText(previousQuestionsHint) && !esMarcadorSinPreguntasPrevias(previousQuestionsHint)) {
            preguntasPrevias.addAll(previousQuestionsHint.lines()
                    .map(String::trim)
                    .filter(StringUtils::hasText)
                    .toList());
        }

        preguntasPrevias.addAll(acceptedQuestions.stream()
                .map(FidquestQuestionDraft::pregunta)
                .filter(StringUtils::hasText)
                .toList());

        return preguntasPrevias.isEmpty() ? "No hay preguntas previas" : limitarPreguntasPrevias(String.join("\n", preguntasPrevias));
    }

    private boolean esMarcadorSinPreguntasPrevias(String value) {
        String trimmed = value.trim();
        return "ninguna".equalsIgnoreCase(trimmed) || "no hay preguntas previas".equalsIgnoreCase(trimmed);
    }

    private String normalizarTexto(String value) {
        return StringUtils.hasText(value) ? value.trim().replaceAll("\\s+", " ") : "";
    }

    public String resolveGameContext(Long documentId, String query) {
        if (documentId == null || documentId <= 0) {
            throw new IllegalArgumentException("documentId es obligatorio para construir el contexto de juego");
        }
        String normalizedQuery = normalizarTexto(query);
        if (!StringUtils.hasText(normalizedQuery)) {
            throw new IllegalArgumentException("La consulta para construir el contexto de juego no puede estar vacia");
        }

        String cacheKey = construirGameContextCacheKey(documentId, normalizedQuery, properties.getTopK(),
                properties.getSimilarityThreshold(), properties.getContextChunkLimit());
        String cachedContext = gameContextCache.getIfPresent(cacheKey);
        if (StringUtils.hasText(cachedContext)) {
            return cachedContext;
        }

        List<Document> relevantChunks = vectorIndexService.searchRelevantChunks(documentId, normalizedQuery, null);
        String context = construirContexto(relevantChunks);
        if (StringUtils.hasText(context)) {
            gameContextCache.put(cacheKey, context);
        }
        return context;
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

    private String construirGameContextCacheKey(Long documentId, String query, int topK, double similarityThreshold,
            int contextChunkLimit) {
        return documentId + "|" + query + "|" + topK + "|" + similarityThreshold + "|" + contextChunkLimit;
    }

    private String extraerTextoRespuesta(ChatResponse chatResponse) {
        if (chatResponse == null || chatResponse.getResult() == null
                || !StringUtils.hasText(chatResponse.getResult().getOutput().getText())) {
            throw new IllegalStateException("El modelo no devolvio contenido de texto para parsear");
        }

        return chatResponse.getResult().getOutput().getText();
    }

    private void logOllamaUsage(Long documentId, DificultadFidquest dificultad, int requestedQuestions,
            ChatResponse chatResponse, long startedAt) {
        if (chatResponse == null || chatResponse.getMetadata() == null) {
            log.info("Question generation metadata unavailable: documentId={}, difficulty={}, count={}", documentId,
                    dificultad, requestedQuestions);
            return;
        }

        Usage usage = chatResponse.getMetadata().getUsage();
        Duration promptEvalDuration = getDurationMetadata(chatResponse, "prompt-eval-duration");
        Duration evalDuration = getDurationMetadata(chatResponse, "eval-duration");
        Duration loadDuration = getDurationMetadata(chatResponse, "load-duration");
        Duration totalDuration = getDurationMetadata(chatResponse, "total-duration");
        long wallClockMillis = Duration.ofNanos(System.nanoTime() - startedAt).toMillis();

        Integer promptTokens = usage != null ? usage.getPromptTokens() : null;
        Integer completionTokens = usage != null ? usage.getCompletionTokens() : null;
        Integer totalTokens = usage != null ? usage.getTotalTokens() : null;

        log.info("Question generation usage: documentId={}, difficulty={}, count={}, promptTokens={}, completionTokens={}, totalTokens={}, promptEvalMs={}, evalMs={}, loadMs={}, totalMs={}, wallClockMs={}",
                documentId, dificultad, requestedQuestions, promptTokens, completionTokens, totalTokens,
                toMillis(promptEvalDuration), toMillis(evalDuration), toMillis(loadDuration), toMillis(totalDuration),
                wallClockMillis);
    }

    private Duration getDurationMetadata(ChatResponse chatResponse, String key) {
        Object value = chatResponse.getMetadata().get(key);
        return value instanceof Duration duration ? duration : null;
    }

    private Long toMillis(Duration duration) {
        return duration != null ? duration.toMillis() : null;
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

    private boolean puedeGenerarPreguntas(EstadoIndexacionFidquest estadoIndexacion) {
        return estadoIndexacion == EstadoIndexacionFidquest.INDEXADO
                || estadoIndexacion == EstadoIndexacionFidquest.INDEXADO_CON_ERRORES;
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
