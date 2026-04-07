package com.fadd.fidquest.ai.service;

import com.fadd.fidquest.entity.ChunkFidquest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.retry.annotation.Backoff;
import org.springframework.retry.annotation.Recover;
import org.springframework.retry.annotation.Retryable;
import org.springframework.stereotype.Service;

@Service
public class FidquestChunkIndexRetryService {

    private static final Logger log = LoggerFactory.getLogger(FidquestChunkIndexRetryService.class);

    private final FidquestVectorIndexService vectorIndexService;

    public FidquestChunkIndexRetryService(FidquestVectorIndexService vectorIndexService) {
        this.vectorIndexService = vectorIndexService;
    }

    @Retryable(
            retryFor = Exception.class,
            maxAttemptsExpression = "${fidquest.ingestion.indexing-max-attempts:3}",
            backoff = @Backoff(
                    delayExpression = "${fidquest.ingestion.indexing-backoff-ms:500}",
                    multiplierExpression = "${fidquest.ingestion.indexing-backoff-multiplier:2.0}"
            )
    )
    public boolean indexChunk(ChunkFidquest chunk) {
        log.info("Indexing chunk {} for document {}", chunk.getIndiceChunk(), chunk.getDocumento().getId());
        vectorIndexService.indexChunk(chunk);
        return true;
    }

    @Recover
    public boolean recover(Exception exception, ChunkFidquest chunk) {
        log.error("Chunk {} for document {} failed indexing after retries: {}", chunk.getIndiceChunk(),
                chunk.getDocumento() != null ? chunk.getDocumento().getId() : null, exception.getMessage(), exception);
        return false;
    }
}