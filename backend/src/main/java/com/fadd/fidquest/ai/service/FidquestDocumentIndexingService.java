package com.fadd.fidquest.ai.service;

import com.fadd.fidquest.ai.event.FidquestDocumentIndexRequestedEvent;
import com.fadd.fidquest.entity.ChunkFidquest;
import com.fadd.fidquest.entity.DocumentoFidquest;
import com.fadd.fidquest.enums.EstadoIndexacionFidquest;
import com.fadd.fidquest.repository.ChunkFidquestRepository;
import com.fadd.fidquest.repository.DocumentoFidquestRepository;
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
    private final TransactionTemplate transactionTemplate;

    public FidquestDocumentIndexingService(DocumentoFidquestRepository documentoRepository,
                                           ChunkFidquestRepository chunkRepository,
                                           FidquestChunkIndexRetryService chunkIndexRetryService,
                                           ApplicationEventPublisher eventPublisher,
                                           PlatformTransactionManager transactionManager) {
        this.documentoRepository = documentoRepository;
        this.chunkRepository = chunkRepository;
        this.chunkIndexRetryService = chunkIndexRetryService;
        this.eventPublisher = eventPublisher;
        this.transactionTemplate = new TransactionTemplate(transactionManager);
    }

    @Async("taskExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onDocumentCommitted(FidquestDocumentIndexRequestedEvent event) {
        try {
            transactionTemplate.executeWithoutResult(status -> indexDocumentInTransaction(event.documentoId()));
        }
        catch (Exception exception) {
            log.error("Error inesperado indexando el documento {}", event.documentoId(), exception);
            transactionTemplate.executeWithoutResult(status -> markDocumentFailed(event.documentoId()));
        }
    }

    private void indexDocumentInTransaction(Long documentoId) {
        DocumentoFidquest documento = documentoRepository.findById(documentoId)
                .orElseThrow(() -> new IllegalArgumentException("Documento FiDQuest no encontrado: " + documentoId));

        if (documento.getChunks() == null || documento.getChunks().isEmpty()) {
            markDocumentFailed(documentoId);
            return;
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