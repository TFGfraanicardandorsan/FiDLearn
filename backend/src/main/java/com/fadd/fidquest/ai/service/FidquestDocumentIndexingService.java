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
        try {
            Boolean indexed = transactionTemplate.execute(status -> indexDocumentInTransaction(event.documentoId()));
            if (Boolean.TRUE.equals(indexed)) {
                metricsService.recordDocumentIndexingSuccess(System.nanoTime() - startedAt);
                questionPrewarmService.prewarmDocument(event.documentoId());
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

    private boolean indexDocumentInTransaction(Long documentoId) {
        DocumentoFidquest documento = documentoRepository.findById(documentoId)
                .orElseThrow(() -> new IllegalArgumentException("Documento FiDQuest no encontrado: " + documentoId));

        if (documento.getChunks() == null || documento.getChunks().isEmpty()) {
            markDocumentFailed(documentoId);
            return false;
        }

        documento.setEstadoIndexacion(EstadoIndexacionFidquest.INDEXANDO);
        documentoRepository.save(documento);

        boolean allIndexed = true;
        for (ChunkFidquest chunk : documento.getChunks()) {
            chunk.setEstadoIndexacion(EstadoIndexacionFidquest.INDEXANDO);
            chunkRepository.save(chunk);

            boolean indexed = chunkIndexRetryService.indexChunk(chunk);
            chunk.setEstadoIndexacion(indexed ? EstadoIndexacionFidquest.INDEXADO : EstadoIndexacionFidquest.FALLIDO);
            chunkRepository.save(chunk);
            allIndexed &= indexed;
        }

        documento.setEstadoIndexacion(allIndexed ? EstadoIndexacionFidquest.INDEXADO : EstadoIndexacionFidquest.FALLIDO);
        documentoRepository.save(documento);
        log.info("Documento {} indexado con estado {}", documentoId, documento.getEstadoIndexacion());
        return allIndexed;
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
}