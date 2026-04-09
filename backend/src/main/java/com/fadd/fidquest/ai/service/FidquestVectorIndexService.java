package com.fadd.fidquest.ai.service;

import com.fadd.fidquest.ai.config.FidquestAiProperties;
import com.fadd.fidquest.entity.ChunkFidquest;
import com.fadd.fidquest.enums.DificultadFidquest;
import com.fadd.fidquest.repository.ChunkFidquestRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
public class FidquestVectorIndexService {

    private static final Logger log = LoggerFactory.getLogger(FidquestVectorIndexService.class);

    private final VectorStore vectorStore;
    private final FidquestChunkDocumentMapper chunkDocumentMapper;
    private final ChunkFidquestRepository chunkRepository;
    private final FidquestAiProperties properties;

    public FidquestVectorIndexService(VectorStore vectorStore,
                                      FidquestChunkDocumentMapper chunkDocumentMapper,
                                      ChunkFidquestRepository chunkRepository,
                                      FidquestAiProperties properties) {
        this.vectorStore = vectorStore;
        this.chunkDocumentMapper = chunkDocumentMapper;
        this.chunkRepository = chunkRepository;
        this.properties = properties;
    }

    public void indexChunk(ChunkFidquest chunk) {
        if (chunk == null || !StringUtils.hasText(chunk.getTexto())) {
            return;
        }
        long startedAt = System.nanoTime();
        List<Document> documents = new ArrayList<>();
        documents.add(chunkDocumentMapper.toDocument(chunk));
        log.info("FiDQuest embedding add started: documentId={}, chunkIndex={}, documents={}, textChars={}, tokensEstimados={}",
                chunk.getDocumento() != null ? chunk.getDocumento().getId() : null,
                chunk.getIndiceChunk(),
                documents.size(),
                chunk.getTexto().length(),
                chunk.getTokensEstimados());
        vectorStore.add(documents);
        log.info("FiDQuest embedding add finished: documentId={}, chunkIndex={}, documents={}, elapsedMs={}",
                chunk.getDocumento() != null ? chunk.getDocumento().getId() : null,
                chunk.getIndiceChunk(), documents.size(), elapsedMillis(startedAt));
    }

    public void indexChunks(List<ChunkFidquest> chunks) {
        if (chunks == null || chunks.isEmpty()) {
            return;
        }

        long startedAt = System.nanoTime();

        List<Document> documents = chunks.stream()
                .filter(chunk -> chunk != null && StringUtils.hasText(chunk.getTexto()))
                .map(chunkDocumentMapper::toDocument)
                .collect(Collectors.toList());

        if (!documents.isEmpty()) {
            int totalTokens = chunks.stream()
                    .filter(chunk -> chunk != null && chunk.getTokensEstimados() != null)
                    .mapToInt(chunk -> chunk.getTokensEstimados())
                    .sum();
            log.info("FiDQuest embedding batch add started: chunksInput={}, documents={}, totalTokensEstimados={}",
                    chunks.size(), documents.size(), totalTokens);
            vectorStore.add(documents);
            log.info("FiDQuest embedding batch add finished: chunksInput={}, documents={}, elapsedMs={}",
                    chunks.size(), documents.size(), elapsedMillis(startedAt));
        }
    }

    public List<Document> searchRelevantChunks(Long documentId, String query, DificultadFidquest dificultad) {
        if (documentId == null || documentId <= 0) {
            throw new IllegalArgumentException("documentId es obligatorio para el retrieval de FiDQuest");
        }
        if (!StringUtils.hasText(query)) {
            throw new IllegalArgumentException("La consulta para retrieval no puede estar vacia");
        }

        long startedAt = System.nanoTime();
        log.info("FiDQuest retrieval started: documentId={}, queryChars={}, topK={}, similarityThreshold={}, contextChunkLimit={}, difficulty={}",
                documentId, query.length(), properties.getTopK(), properties.getSimilarityThreshold(),
                properties.getContextChunkLimit(), dificultad);

        List<Document> documents = buscarConFiltro(documentId, query, dificultad, properties.getSimilarityThreshold());
        if (!documents.isEmpty()) {
            List<Document> filtrados = filtrarPorDificultad(documents, dificultad);
            logRetrievalResult(documentId, dificultad, "similarity-threshold", filtrados.size(), startedAt);
            return filtrados;
        }

        documents = buscarConFiltro(documentId, query, dificultad, 0.0);
        if (!documents.isEmpty()) {
            List<Document> filtrados = filtrarPorDificultad(documents, dificultad);
            logRetrievalResult(documentId, dificultad, "similarity-fallback", filtrados.size(), startedAt);
            return filtrados;
        }

        documents = buscarPorDocumentoSinSimilitud(documentId, dificultad);
        if (!documents.isEmpty()) {
            logRetrievalResult(documentId, dificultad, "document-fallback", documents.size(), startedAt);
            return documents;
        }

        List<Document> persisted = buscarChunksPersistidos(documentId, dificultad);
        logRetrievalResult(documentId, dificultad, "persisted-chunks", persisted.size(), startedAt);
        return persisted;
    }

    private List<Document> buscarConFiltro(Long documentId, String query, DificultadFidquest dificultad, double similarityThreshold) {
        SearchRequest.Builder requestBuilder = SearchRequest.builder()
            .query(Objects.requireNonNull(query))
            .topK(properties.getTopK())
            .similarityThreshold(similarityThreshold)
            .filterExpression("documentoId == " + documentId);

        List<Document> documents = vectorStore.similaritySearch(requestBuilder.build());
        return documents != null ? documents : List.of();
    }

    private List<Document> buscarPorDocumentoSinSimilitud(Long documentId, DificultadFidquest dificultad) {
        SearchRequest.Builder requestBuilder = SearchRequest.builder()
            .query("FiDQuest documento " + documentId)
            .topK(Math.max(properties.getTopK(), properties.getContextChunkLimit()))
            .similarityThreshold(0.0)
            .filterExpression("documentoId == " + documentId);

        List<Document> documents = vectorStore.similaritySearch(requestBuilder.build());
        return filtrarPorDificultad(documents != null ? documents : List.of(), dificultad);
    }

    private List<Document> buscarChunksPersistidos(Long documentId, DificultadFidquest dificultad) {
        List<Document> documents = chunkRepository.findByDocumentoIdOrderByIndiceChunkAsc(documentId).stream()
                .filter(chunk -> chunk != null && StringUtils.hasText(chunk.getTexto()))
                .map(chunkDocumentMapper::toDocument)
                .limit(Math.max(properties.getContextChunkLimit(), 1))
                .collect(Collectors.toList());

        return filtrarPorDificultad(documents, dificultad);
    }

    private List<Document> filtrarPorDificultad(List<Document> documents, DificultadFidquest dificultad) {
        if (dificultad == null) {
            return documents;
        }

        List<Document> filtrados = documents.stream()
            .filter(document -> dificultad.name().equals(String.valueOf(document.getMetadata().get("difficulty"))))
            .collect(Collectors.toList());

        return filtrados.isEmpty() ? documents : filtrados;
    }

    private void logRetrievalResult(Long documentId, DificultadFidquest dificultad, String path, int resultCount,
            long startedAt) {
        log.info("FiDQuest retrieval completed: documentId={}, path={}, resultCount={}, difficulty={}, elapsedMs={}",
                documentId, path, resultCount, dificultad, elapsedMillis(startedAt));
    }

    private long elapsedMillis(long startedAt) {
        return (System.nanoTime() - startedAt) / 1_000_000L;
    }
}
