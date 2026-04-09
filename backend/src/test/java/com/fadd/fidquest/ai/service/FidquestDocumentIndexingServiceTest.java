package com.fadd.fidquest.ai.service;

import com.fadd.fidquest.ai.event.FidquestDocumentIndexRequestedEvent;
import com.fadd.fidquest.entity.ChunkFidquest;
import com.fadd.fidquest.entity.DocumentoFidquest;
import com.fadd.fidquest.enums.EstadoIndexacionFidquest;
import com.fadd.fidquest.repository.ChunkFidquestRepository;
import com.fadd.fidquest.repository.DocumentoFidquestRepository;
import com.fadd.fidquest.service.FidquestOperationalMetricsService;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentMatchers;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.AbstractPlatformTransactionManager;
import org.springframework.transaction.support.DefaultTransactionStatus;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class FidquestDocumentIndexingServiceTest {

    @Test
    void indexesDocumentAsPartialWhenSomeChunksFail() {
        DocumentoFidquest documento = new DocumentoFidquest();
        documento.setId(7L);
        documento.setChunks(new ArrayList<>());

        ChunkFidquest chunk1 = new ChunkFidquest();
        chunk1.setDocumento(documento);
        chunk1.setIndiceChunk(1);
        chunk1.setTexto("chunk 1");

        ChunkFidquest chunk2 = new ChunkFidquest();
        chunk2.setDocumento(documento);
        chunk2.setIndiceChunk(2);
        chunk2.setTexto("chunk 2");

        ChunkFidquest chunk3 = new ChunkFidquest();
        chunk3.setDocumento(documento);
        chunk3.setIndiceChunk(3);
        chunk3.setTexto("chunk 3");

        documento.getChunks().addAll(List.of(chunk1, chunk2, chunk3));

        DocumentoFidquestRepository documentoRepository = mock(DocumentoFidquestRepository.class);
        ChunkFidquestRepository chunkRepository = mock(ChunkFidquestRepository.class);
        FidquestChunkIndexRetryService chunkIndexRetryService = mock(FidquestChunkIndexRetryService.class);
        ApplicationEventPublisher eventPublisher = mock(ApplicationEventPublisher.class);
        FidquestQuestionPrewarmService questionPrewarmService = mock(FidquestQuestionPrewarmService.class);
        FidquestOperationalMetricsService metricsService = mock(FidquestOperationalMetricsService.class);

        when(documentoRepository.findById(7L)).thenReturn(Optional.of(documento));
        when(documentoRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        when(chunkRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        when(chunkIndexRetryService.indexChunk(any())).thenAnswer(invocation -> {
            ChunkFidquest chunk = invocation.getArgument(0);
            return !Integer.valueOf(2).equals(chunk.getIndiceChunk());
        });

        FidquestDocumentIndexingService service = new FidquestDocumentIndexingService(
                documentoRepository,
                chunkRepository,
                chunkIndexRetryService,
                eventPublisher,
                questionPrewarmService,
                metricsService,
                new NoOpTransactionManager());

        service.onDocumentCommitted(new FidquestDocumentIndexRequestedEvent(7L));

        assertEquals(EstadoIndexacionFidquest.INDEXADO_CON_ERRORES, documento.getEstadoIndexacion());
        assertEquals(EstadoIndexacionFidquest.INDEXADO, chunk1.getEstadoIndexacion());
        assertEquals(EstadoIndexacionFidquest.FALLIDO, chunk2.getEstadoIndexacion());
        assertEquals(EstadoIndexacionFidquest.INDEXADO, chunk3.getEstadoIndexacion());

        verify(questionPrewarmService).prewarmDocument(7L);
        verify(metricsService).recordDocumentIndexingSuccess(ArgumentMatchers.anyLong());
        verify(metricsService, never()).recordDocumentIndexingFailure(ArgumentMatchers.anyLong());
    }

    @Test
    void keepsIndexedDocumentUsableWhenPrewarmFails() {
        DocumentoFidquest documento = new DocumentoFidquest();
        documento.setId(7L);
        documento.setChunks(new ArrayList<>());

        ChunkFidquest chunk = new ChunkFidquest();
        chunk.setDocumento(documento);
        chunk.setIndiceChunk(1);
        chunk.setTexto("chunk 1");
        documento.getChunks().add(chunk);

        DocumentoFidquestRepository documentoRepository = mock(DocumentoFidquestRepository.class);
        ChunkFidquestRepository chunkRepository = mock(ChunkFidquestRepository.class);
        FidquestChunkIndexRetryService chunkIndexRetryService = mock(FidquestChunkIndexRetryService.class);
        ApplicationEventPublisher eventPublisher = mock(ApplicationEventPublisher.class);
        FidquestQuestionPrewarmService questionPrewarmService = mock(FidquestQuestionPrewarmService.class);
        FidquestOperationalMetricsService metricsService = mock(FidquestOperationalMetricsService.class);

        when(documentoRepository.findById(7L)).thenReturn(Optional.of(documento));
        when(documentoRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        when(chunkRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        when(chunkIndexRetryService.indexChunk(any())).thenReturn(true);
        doThrow(new RuntimeException("prewarm unavailable")).when(questionPrewarmService).prewarmDocument(7L);

        FidquestDocumentIndexingService service = new FidquestDocumentIndexingService(
                documentoRepository,
                chunkRepository,
                chunkIndexRetryService,
                eventPublisher,
                questionPrewarmService,
                metricsService,
                new NoOpTransactionManager());

        service.onDocumentCommitted(new FidquestDocumentIndexRequestedEvent(7L));

        assertEquals(EstadoIndexacionFidquest.INDEXADO, documento.getEstadoIndexacion());
        assertEquals(EstadoIndexacionFidquest.INDEXADO, chunk.getEstadoIndexacion());
        verify(metricsService).recordDocumentIndexingSuccess(ArgumentMatchers.anyLong());
        verify(metricsService, never()).recordDocumentIndexingFailure(ArgumentMatchers.anyLong());
    }

    private static final class NoOpTransactionManager extends AbstractPlatformTransactionManager {

        @Override
        protected Object doGetTransaction() {
            return new Object();
        }

        @Override
        protected void doBegin(Object transaction, TransactionDefinition definition) {
        }

        @Override
        protected void doCommit(DefaultTransactionStatus status) {
        }

        @Override
        protected void doRollback(DefaultTransactionStatus status) {
        }
    }
}