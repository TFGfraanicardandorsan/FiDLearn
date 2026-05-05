package com.fadd.fidquest.ai.service;

import com.fadd.fidquest.ai.event.FidquestDocumentIndexRequestedEvent;
import com.fadd.fidquest.entity.ChunkFidquest;
import com.fadd.fidquest.entity.DocumentoFidquest;
import com.fadd.fidquest.enums.EstadoIndexacionFidquest;
import com.fadd.fidquest.repository.ChunkFidquestRepository;
import com.fadd.fidquest.repository.DocumentoFidquestRepository;
import com.fadd.fidquest.service.FidquestOperationalMetricsService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.support.TransactionTemplate;

@Service
public class FidquestDocumentIndexingService {

    private static final Logger log = LoggerFactory.getLogger(FidquestDocumentIndexingService.class);

    private record IndexingOutcome(int indexedChunks, int failedChunks, EstadoIndexacionFidquest estadoFinal) {
        boolean hasIndexedChunks() {
            return indexedChunks > 0;
        }

        boolean isPartial() {
            return indexedChunks > 0 && failedChunks > 0;
        }
    }

    private final DocumentoFidquestRepository documentoRepository;
    private final ChunkFidquestRepository chunkRepository;
    private final FidquestChunkIndexRetryService chunkIndexRetryService;
    private final ApplicationEventPublisher eventPublisher;
    private final FidquestQuestionPrewarmService questionPrewarmService;
    private final FidquestOperationalMetricsService metricsService;
    private final TransactionTemplate transactionTemplate;

    public FidquestDocumentIndexingService(DocumentoFidquestRepository documentoRepository,
                                           ChunkFidquestRepository chunkRepository,
                                           FidquestChunkIndexRetryService chunkIndexRetryService,
                                           ApplicationEventPublisher eventPublisher,
                                           FidquestQuestionPrewarmService questionPrewarmService,
                                           FidquestOperationalMetricsService metricsService,
                                           PlatformTransactionManager transactionManager) {
        this.documentoRepository = documentoRepository;
        this.chunkRepository = chunkRepository;
        this.chunkIndexRetryService = chunkIndexRetryService;
        this.eventPublisher = eventPublisher;
        this.questionPrewarmService = questionPrewarmService;
        this.metricsService = metricsService;
        this.transactionTemplate = new TransactionTemplate(transactionManager);
    }

    @Async("taskExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onDocumentCommitted(FidquestDocumentIndexRequestedEvent event) {
        long startedAt = System.nanoTime();
        log.info("FiDQuest indexing workflow started: documentId={}", event.documentoId());
        try {
            IndexingOutcome outcome = transactionTemplate.execute(status -> indexDocumentInTransaction(event.documentoId()));
            if (outcome != null && outcome.hasIndexedChunks()) {
                metricsService.recordDocumentIndexingSuccess(System.nanoTime() - startedAt);
                log.info("FiDQuest indexing workflow completed: documentId={}, indexedChunks={}, failedChunks={}, state={}, elapsedMs={}",
                        event.documentoId(), outcome.indexedChunks(), outcome.failedChunks(), outcome.estadoFinal(), elapsedMillis(startedAt));
                if (outcome.isPartial()) {
                    log.warn("Documento {} indexado parcialmente: {} chunks indexados, {} fallidos", event.documentoId(),
                            outcome.indexedChunks(), outcome.failedChunks());
                }
                try {
                    long prewarmStartedAt = System.nanoTime();
                    log.info("FiDQuest prewarm started: documentId={}", event.documentoId());
                    questionPrewarmService.prewarmDocument(event.documentoId());
                    log.info("FiDQuest prewarm triggered: documentId={}, elapsedMs={}", event.documentoId(), elapsedMillis(prewarmStartedAt));
                }
                catch (RuntimeException exception) {
                    log.warn("Prewarm no disponible para el documento {}: {}", event.documentoId(), exception.getMessage());
                }
            }
            else {
                metricsService.recordDocumentIndexingFailure(System.nanoTime() - startedAt);
            }
        }
        catch (Exception exception) {
            metricsService.recordDocumentIndexingFailure(System.nanoTime() - startedAt);
            log.error("Error inesperado indexando el documento {}", event.documentoId(), exception);
            transactionTemplate.executeWithoutResult(status -> markDocumentFailed(event.documentoId()));
        }
    }

    private IndexingOutcome indexDocumentInTransaction(Long documentoId) {
        DocumentoFidquest documento = documentoRepository.findById(documentoId)
                .orElseThrow(() -> new IllegalArgumentException("Documento FiDQuest no encontrado: " + documentoId));

        if (documento.getChunks() == null || documento.getChunks().isEmpty()) {
            markDocumentFailed(documentoId);
            return new IndexingOutcome(0, 0, EstadoIndexacionFidquest.FALLIDO);
        }

        documento.setEstadoIndexacion(EstadoIndexacionFidquest.INDEXANDO);
        documentoRepository.save(documento);

        int totalChunks = documento.getChunks().size();
        int totalTokensEstimados = documento.getChunks().stream()
            .mapToInt(chunk -> chunk.getTokensEstimados() != null ? chunk.getTokensEstimados() : 0)
            .sum();
        long startedAt = System.nanoTime();

        log.info("FiDQuest indexing transaction started: documentId={}, chunks={}, estimatedTokens={}",
            documentoId, totalChunks, totalTokensEstimados);

        int indexedChunks = 0;
        int failedChunks = 0;
        for (ChunkFidquest chunk : documento.getChunks()) {
            chunk.setEstadoIndexacion(EstadoIndexacionFidquest.INDEXANDO);
            chunkRepository.save(chunk);

            boolean indexed = chunkIndexRetryService.indexChunk(chunk);
            chunk.setEstadoIndexacion(indexed ? EstadoIndexacionFidquest.INDEXADO : EstadoIndexacionFidquest.FALLIDO);
            chunkRepository.save(chunk);
            if (indexed) {
                indexedChunks++;
            }
            else {
                failedChunks++;
            }
        }

        EstadoIndexacionFidquest estadoFinal;
        if (indexedChunks == 0) {
            estadoFinal = EstadoIndexacionFidquest.FALLIDO;
        }
        else if (failedChunks > 0) {
            estadoFinal = EstadoIndexacionFidquest.INDEXADO_CON_ERRORES;
        }
        else {
            estadoFinal = EstadoIndexacionFidquest.INDEXADO;
        }

        documento.setEstadoIndexacion(estadoFinal);
        documentoRepository.save(documento);
    log.info("FiDQuest indexing transaction completed: documentId={}, state={}, indexedChunks={}, failedChunks={}, elapsedMs={}",
        documentoId, documento.getEstadoIndexacion(), indexedChunks, failedChunks, elapsedMillis(startedAt));
        return new IndexingOutcome(indexedChunks, failedChunks, estadoFinal);
    }

    private void markDocumentFailed(Long documentoId) {
        DocumentoFidquest documento = documentoRepository.findById(documentoId)
                .orElseThrow(() -> new IllegalArgumentException("Documento FiDQuest no encontrado: " + documentoId));
        documento.setEstadoIndexacion(EstadoIndexacionFidquest.FALLIDO);
        documentoRepository.save(documento);
        for (ChunkFidquest chunk : documento.getChunks()) {
            chunk.setEstadoIndexacion(EstadoIndexacionFidquest.FALLIDO);
            chunkRepository.save(chunk);
        }
    }

    @Transactional
    public void requestReindex(Long documentoId) {
        DocumentoFidquest documento = documentoRepository.findById(documentoId)
                .orElseThrow(() -> new IllegalArgumentException("Documento FiDQuest no encontrado: " + documentoId));

        documento.setEstadoIndexacion(EstadoIndexacionFidquest.PENDIENTE);
        documentoRepository.save(documento);
        for (ChunkFidquest chunk : documento.getChunks()) {
            chunk.setEstadoIndexacion(EstadoIndexacionFidquest.PENDIENTE);
            chunkRepository.save(chunk);
        }
        eventPublisher.publishEvent(new FidquestDocumentIndexRequestedEvent(documentoId));
    }

    private long elapsedMillis(long startedAt) {
        return (System.nanoTime() - startedAt) / 1_000_000L;
    }
}