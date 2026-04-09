package com.fadd.fidquest.ai.service;

import com.fadd.fidquest.ai.config.FidquestPrewarmProperties;
import com.fadd.fidquest.entity.CuestionarioFidquest;
import com.fadd.fidquest.repository.CuestionarioFidquestRepository;
import com.fadd.fidquest.service.FidquestOperationalMetricsService;
import com.fadd.fidquest.service.FidquestQuestionQueryBuilder;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
public class FidquestQuestionPrewarmService {

    private static final Logger log = LoggerFactory.getLogger(FidquestQuestionPrewarmService.class);

    private final CuestionarioFidquestRepository cuestionarioRepository;
    private final FidquestQuestionGenerationService questionGenerationService;
    private final FidquestQuestionQueryBuilder questionQueryBuilder;
    private final FidquestPrewarmProperties prewarmProperties;
    private final FidquestOperationalMetricsService metricsService;

    public FidquestQuestionPrewarmService(CuestionarioFidquestRepository cuestionarioRepository,
                                          FidquestQuestionGenerationService questionGenerationService,
                                          FidquestQuestionQueryBuilder questionQueryBuilder,
                                          FidquestPrewarmProperties prewarmProperties,
                                          FidquestOperationalMetricsService metricsService) {
        this.cuestionarioRepository = cuestionarioRepository;
        this.questionGenerationService = questionGenerationService;
        this.questionQueryBuilder = questionQueryBuilder;
        this.prewarmProperties = prewarmProperties;
        this.metricsService = metricsService;
    }

    @Async("taskExecutor")
    public void prewarmDocument(Long documentoId) {
        long startedAt = System.nanoTime();
        if (!prewarmProperties.isEnabled()) {
            log.debug("Prewarm deshabilitado: documentId={}", documentoId);
            metricsService.recordQuestionPrewarmSkipped("disabled");
            return;
        }

        log.info("FiDQuest prewarm started: documentId={}, maxQuestionnaires={}", documentoId,
                Math.max(prewarmProperties.getMaxQuestionnairesPerDocument(), 0));

        List<CuestionarioFidquest> cuestionarios = cuestionarioRepository
                .findByDocumentoIdAndActivoTrueOrderByFechaGeneracionDesc(documentoId)
                .stream()
                .filter(cuestionario -> Boolean.TRUE.equals(cuestionario.getActivo()))
                .limit(Math.max(prewarmProperties.getMaxQuestionnairesPerDocument(), 0))
                .toList();

        if (cuestionarios.isEmpty()) {
            log.debug("Sin cuestionarios activos para prewarm: documentId={}", documentoId);
            metricsService.recordQuestionPrewarmSkipped("empty");
            return;
        }

        int procesados = 0;
        try {
            for (CuestionarioFidquest cuestionario : cuestionarios) {
                if (cuestionario == null || cuestionario.getDocumento() == null) {
                    continue;
                }

                String query = questionQueryBuilder.buildGameQuery(cuestionario);
                if (!StringUtils.hasText(query)) {
                    continue;
                }

                long questionnaireStartedAt = System.nanoTime();
                log.info("FiDQuest prewarm questionnaire started: documentId={}, questionnaireId={}, queryChars={}",
                        documentoId, cuestionario.getId(), query.length());
                questionGenerationService.generateGameQuestions(documentoId, query);
                procesados++;
                log.info("FiDQuest prewarm questionnaire completed: documentId={}, questionnaireId={}, elapsedMs={}",
                        documentoId, cuestionario.getId(), elapsedMillis(questionnaireStartedAt));
            }
            metricsService.recordQuestionPrewarmSuccess(procesados, System.nanoTime() - startedAt);
            log.info("FiDQuest prewarm completed: documentId={}, processedQuestionnaires={}, elapsedMs={}",
                    documentoId, procesados, elapsedMillis(startedAt));
        }
        catch (RuntimeException exception) {
            metricsService.recordQuestionPrewarmFailure(procesados, System.nanoTime() - startedAt);
            log.warn("Prewarm fallido para documento {} tras {} cuestionarios: {}", documentoId, procesados,
                    exception.getMessage());
        }
    }

    private long elapsedMillis(long startedAt) {
        return (System.nanoTime() - startedAt) / 1_000_000L;
    }
}