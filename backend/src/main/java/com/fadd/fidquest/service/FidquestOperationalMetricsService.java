package com.fadd.fidquest.service;

import com.fadd.fidquest.enums.DificultadFidquest;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Timer;
import org.springframework.stereotype.Service;

import java.time.Duration;

@Service
public class FidquestOperationalMetricsService {

    private static final String QUESTION_GENERATION_COUNTER = "fidquest.question_generation.total";
    private static final String QUESTION_GENERATION_CACHE_COUNTER = "fidquest.question_generation.cache";
    private static final String QUESTION_GENERATION_TIMER = "fidquest.question_generation.duration";
    private static final String PREWARM_COUNTER = "fidquest.question_prewarm.total";
    private static final String PREWARM_TIMER = "fidquest.question_prewarm.duration";
    private static final String INDEXING_COUNTER = "fidquest.document_indexing.total";
    private static final String INDEXING_TIMER = "fidquest.document_indexing.duration";
    private static final String EMBEDDING_COUNTER = "fidquest.embedding.total";
    private static final String EMBEDDING_TIMER = "fidquest.embedding.duration";

    private final MeterRegistry meterRegistry;

    public FidquestOperationalMetricsService(MeterRegistry meterRegistry) {
        this.meterRegistry = meterRegistry;
    }

    public void recordQuestionGenerationCacheHit(DificultadFidquest dificultad) {
        counter(QUESTION_GENERATION_CACHE_COUNTER, dificultad, "hit").increment();
    }

    public void recordQuestionGenerationCacheMiss(DificultadFidquest dificultad) {
        counter(QUESTION_GENERATION_CACHE_COUNTER, dificultad, "miss").increment();
    }

    public void recordQuestionGenerationSuccess(DificultadFidquest dificultad, boolean cacheHit, long elapsedNanos) {
        recordGenerationOutcome(dificultad, cacheHit, "success", elapsedNanos);
    }

    public void recordQuestionGenerationFailure(DificultadFidquest dificultad, boolean cacheHit, long elapsedNanos) {
        recordGenerationOutcome(dificultad, cacheHit, "failure", elapsedNanos);
    }

    public void recordQuestionPrewarmSuccess(int cuestionariosProcesados, long elapsedNanos) {
        recordPrewarmOutcome("success", cuestionariosProcesados, elapsedNanos);
    }

    public void recordQuestionPrewarmFailure(int cuestionariosProcesados, long elapsedNanos) {
        recordPrewarmOutcome("failure", cuestionariosProcesados, elapsedNanos);
    }

    public void recordQuestionPrewarmSkipped(String reason) {
        counter(PREWARM_COUNTER, reason, 0).increment();
    }

    public void recordDocumentIndexingSuccess(long elapsedNanos) {
        recordIndexingOutcome("success", elapsedNanos);
    }

    public void recordDocumentIndexingFailure(long elapsedNanos) {
        recordIndexingOutcome("failure", elapsedNanos);
    }

    public void recordEmbeddingSuccess(String operation, int inputs, long elapsedNanos) {
        recordEmbeddingOutcome("success", operation, inputs, elapsedNanos);
    }

    public void recordEmbeddingFailure(String operation, int inputs, long elapsedNanos) {
        recordEmbeddingOutcome("failure", operation, inputs, elapsedNanos);
    }

    private void recordGenerationOutcome(DificultadFidquest dificultad, boolean cacheHit, String outcome,
                                         long elapsedNanos) {
        Counter.builder(QUESTION_GENERATION_COUNTER)
                .tag("difficulty", dificultad != null ? dificultad.name() : "unknown")
                .tag("cache", cacheHit ? "hit" : "miss")
                .tag("outcome", outcome)
                .register(meterRegistry)
                .increment();
        Timer.builder(QUESTION_GENERATION_TIMER)
                .tag("difficulty", dificultad != null ? dificultad.name() : "unknown")
                .tag("cache", cacheHit ? "hit" : "miss")
                .tag("outcome", outcome)
                .register(meterRegistry)
                .record(Duration.ofNanos(Math.max(elapsedNanos, 0L)));
    }

    private void recordPrewarmOutcome(String outcome, int cuestionariosProcesados, long elapsedNanos) {
        Counter.builder(PREWARM_COUNTER)
                .tag("outcome", outcome)
                .tag("questionnaires", String.valueOf(Math.max(cuestionariosProcesados, 0)))
                .register(meterRegistry)
                .increment();
        Timer.builder(PREWARM_TIMER)
                .tag("outcome", outcome)
                .tag("questionnaires", String.valueOf(Math.max(cuestionariosProcesados, 0)))
                .register(meterRegistry)
                .record(Duration.ofNanos(Math.max(elapsedNanos, 0L)));
    }

    private void recordIndexingOutcome(String outcome, long elapsedNanos) {
        Counter.builder(INDEXING_COUNTER)
                .tag("outcome", outcome)
                .register(meterRegistry)
                .increment();
        Timer.builder(INDEXING_TIMER)
                .tag("outcome", outcome)
                .register(meterRegistry)
                .record(Duration.ofNanos(Math.max(elapsedNanos, 0L)));
    }

            private void recordEmbeddingOutcome(String outcome, String operation, int inputs, long elapsedNanos) {
            Counter.builder(EMBEDDING_COUNTER)
                .tag("outcome", outcome)
                .tag("operation", operation != null ? operation : "unknown")
                .tag("inputs", String.valueOf(Math.max(inputs, 0)))
                .register(meterRegistry)
                .increment();
            Timer.builder(EMBEDDING_TIMER)
                .tag("outcome", outcome)
                .tag("operation", operation != null ? operation : "unknown")
                .tag("inputs", String.valueOf(Math.max(inputs, 0)))
                .register(meterRegistry)
                .record(Duration.ofNanos(Math.max(elapsedNanos, 0L)));
            }

    private Counter counter(String meterName, DificultadFidquest dificultad, String label) {
        return Counter.builder(meterName)
                .tag("difficulty", dificultad != null ? dificultad.name() : "unknown")
                .tag("label", label)
                .register(meterRegistry);
    }

    private Counter counter(String meterName, String reason, int ignored) {
        return Counter.builder(meterName)
                .tag("reason", reason)
                .register(meterRegistry);
    }
}