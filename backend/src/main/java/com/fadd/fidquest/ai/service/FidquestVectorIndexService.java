package com.fadd.fidquest.ai.service;

import com.fadd.fidquest.ai.config.FidquestAiProperties;
import com.fadd.fidquest.entity.ChunkFidquest;
import com.fadd.fidquest.enums.DificultadFidquest;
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
    private final FidquestAiProperties properties;

    public FidquestVectorIndexService(VectorStore vectorStore,
                                      FidquestChunkDocumentMapper chunkDocumentMapper,
                                      FidquestAiProperties properties) {
        this.vectorStore = vectorStore;
        this.chunkDocumentMapper = chunkDocumentMapper;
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

        SearchRequest.Builder requestBuilder = SearchRequest.builder()
            .query(Objects.requireNonNull(query))
                .topK(properties.getTopK())
                .similarityThreshold(properties.getSimilarityThreshold())
                .filterExpression("documentoId == " + documentId);

        List<Document> documents = vectorStore.similaritySearch(requestBuilder.build());
        if (documents == null || documents.isEmpty()) {
            return List.of();
        }
        if (dificultad == null) {
            return documents;
        }

        return documents.stream()
                .filter(document -> dificultad.name().equals(String.valueOf(document.getMetadata().get("difficulty"))))
                .collect(Collectors.toList());
    }
}
