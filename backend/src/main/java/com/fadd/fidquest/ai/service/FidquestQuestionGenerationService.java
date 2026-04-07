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
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.document.Document;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class FidquestQuestionGenerationService {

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

            DIFICULTAD ({difficulty}):
            - FACIL: preguntas directas y definiciones básicas.
            - MEDIA: comprensión y relación entre conceptos.
            - DIFICIL: análisis, detalles específicos o implicaciones.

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

            Genera {count} preguntas de dificultad {difficulty}.
            """;

    private final ChatClient chatClient;
    private final FidquestVectorIndexService vectorIndexService;
    private final FidquestAiProperties properties;
    private final FidquestQuestionDraftMapper questionDraftMapper;
    private final DocumentoFidquestRepository documentoRepository;

    public FidquestQuestionGenerationService(ChatClient chatClient,
            FidquestVectorIndexService vectorIndexService,
            FidquestAiProperties properties,
            FidquestQuestionDraftMapper questionDraftMapper,
            DocumentoFidquestRepository documentoRepository) {
        this.chatClient = chatClient;
        this.vectorIndexService = vectorIndexService;
        this.properties = properties;
        this.questionDraftMapper = questionDraftMapper;
        this.documentoRepository = documentoRepository;
    }

    public FidquestQuestionBatchDraft generateQuestions(Long documentId, String query, DificultadFidquest dificultad,
            int count) {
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

        List<Document> relevantChunks = vectorIndexService.searchRelevantChunks(documentId, query, dificultad);
        String context = relevantChunks.stream()
                .limit(properties.getContextChunkLimit())
                .map(Document::getText)
                .filter(StringUtils::hasText)
                .collect(Collectors.joining("\n\n---\n\n"));

        if (!StringUtils.hasText(context)) {
            throw new IllegalStateException("No hay contexto suficiente indexado para generar preguntas");
        }

        FidquestQuestionBatchDraft batchDraft = chatClient.prompt()
                .system(system -> system
                        .text(SYSTEM_PROMPT)
                        .param("count", count)
                        .param("difficulty", dificultad.name())
                        .param("promptVersion", properties.getPromptVersion()))
                .user(user -> user
                        .text(USER_PROMPT)
                        .param("count", count)
                        .param("difficulty", dificultad.name())
                        .param("context", context))
                .call()
                .entity(FidquestQuestionBatchDraft.class);

        return questionDraftMapper.normalizeBatch(batchDraft);
    }

    public FidquestQuestionDraft generateSingleQuestion(Long documentId, String query, DificultadFidquest dificultad) {
        FidquestQuestionBatchDraft batch = generateQuestions(documentId, query, dificultad, 1);
        if (batch.preguntas() == null || batch.preguntas().isEmpty()) {
            throw new IllegalStateException("El modelo no devolvio ninguna pregunta");
        }
        return batch.preguntas().get(0);
    }

    public FidquestQuestionBatchView generatePublicQuestions(Long documentId, String query,
            DificultadFidquest dificultad, int count) {
        return questionDraftMapper.toPublicViewNormalizedBatch(generateQuestions(documentId, query, dificultad, count));
    }

    public FidquestQuestionView generatePublicSingleQuestion(Long documentId, String query,
            DificultadFidquest dificultad) {
        FidquestQuestionBatchView batchView = generatePublicQuestions(documentId, query, dificultad, 1);
        if (batchView.preguntas() == null || batchView.preguntas().isEmpty()) {
            throw new IllegalStateException("El modelo no devolvio ninguna pregunta publica");
        }
        return batchView.preguntas().get(0);
    }
}
