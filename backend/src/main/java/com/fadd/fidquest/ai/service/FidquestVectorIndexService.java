package com.fadd.fidquest.ai.service;

import com.fadd.fidquest.ai.config.FidquestAiProperties;
import com.fadd.fidquest.entity.ChunkFidquest;
import com.fadd.fidquest.enums.DificultadFidquest;
import com.fadd.fidquest.repository.ChunkFidquestRepository;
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
        List<Document> documents = new ArrayList<>();
        documents.add(chunkDocumentMapper.toDocument(chunk));
        vectorStore.add(documents);
    }

    public void indexChunks(List<ChunkFidquest> chunks) {
        if (chunks == null || chunks.isEmpty()) {
            return;
        }

        List<Document> documents = chunks.stream()
                .filter(chunk -> chunk != null && StringUtils.hasText(chunk.getTexto()))
                .map(chunkDocumentMapper::toDocument)
                .collect(Collectors.toList());

        if (!documents.isEmpty()) {
            vectorStore.add(documents);
        }
    }

    public List<Document> searchRelevantChunks(Long documentId, String query, DificultadFidquest dificultad) {
        if (documentId == null || documentId <= 0) {
            throw new IllegalArgumentException("documentId es obligatorio para el retrieval de FiDQuest");
        }
        if (!StringUtils.hasText(query)) {
            throw new IllegalArgumentException("La consulta para retrieval no puede estar vacia");
        }

        List<Document> documents = buscarConFiltro(documentId, query, dificultad, properties.getSimilarityThreshold());
        if (!documents.isEmpty()) {
            return filtrarPorDificultad(documents, dificultad);
        }

        documents = buscarConFiltro(documentId, query, dificultad, 0.0);
        if (!documents.isEmpty()) {
            return filtrarPorDificultad(documents, dificultad);
        }

        documents = buscarPorDocumentoSinSimilitud(documentId, dificultad);
        if (!documents.isEmpty()) {
            return documents;
        }

        return buscarChunksPersistidos(documentId, dificultad);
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
}
