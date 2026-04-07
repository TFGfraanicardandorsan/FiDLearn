package com.fadd.fidquest.ai.service;

import com.fadd.fidquest.ai.config.FidquestAiProperties;
import com.fadd.fidquest.entity.ChunkFidquest;
import com.fadd.fidquest.enums.DificultadFidquest;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.List;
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
        vectorStore.add(List.of(chunkDocumentMapper.toDocument(chunk)));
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

    public List<Document> searchRelevantChunks(String query, DificultadFidquest dificultad) {
        SearchRequest.Builder requestBuilder = SearchRequest.builder()
                .query(query)
                .topK(properties.getTopK())
                .similarityThreshold(properties.getSimilarityThreshold());

        if (dificultad != null) {
            requestBuilder.filterExpression("difficulty == '" + dificultad.name() + "'");
        }

        return vectorStore.similaritySearch(requestBuilder.build());
    }
}
