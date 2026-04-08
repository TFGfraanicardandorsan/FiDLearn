package com.fadd.fidquest.ai.service;

import com.fadd.fidquest.entity.ChunkFidquest;
import org.springframework.ai.document.Document;
import org.springframework.stereotype.Component;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.nio.charset.StandardCharsets;

@Component
public class FidquestChunkDocumentMapper {

    @SuppressWarnings("null")
    public Document toDocument(ChunkFidquest chunk) {
        Map<String, Object> metadata = new LinkedHashMap<>();
        if (chunk.getId() != null) {
            metadata.put("chunkId", chunk.getId());
        }
        if (chunk.getDocumento() != null && chunk.getDocumento().getId() != null) {
            metadata.put("documentoId", chunk.getDocumento().getId());
        }
        if (chunk.getIndiceChunk() != null) {
            metadata.put("indiceChunk", chunk.getIndiceChunk());
        }
        if (chunk.getPaginaInicio() != null) {
            metadata.put("paginaInicio", chunk.getPaginaInicio());
        }
        if (chunk.getPaginaFin() != null) {
            metadata.put("paginaFin", chunk.getPaginaFin());
        }
        if (chunk.getTokensEstimados() != null) {
            metadata.put("tokensEstimados", chunk.getTokensEstimados());
        }
        if (chunk.getDificultadEstimada() != null) {
            metadata.put("difficulty", chunk.getDificultadEstimada().name());
        }
        String text = Objects.requireNonNullElse(chunk.getTexto(), "");
        Document document = chunk.getId() != null
            ? Document.builder()
                .id(UUID.nameUUIDFromBytes(("fidquest-chunk-" + chunk.getId()).getBytes(StandardCharsets.UTF_8)).toString())
                .text(Objects.requireNonNull(text))
                .metadata(metadata)
                .build()
            : new Document(Objects.requireNonNull(text), metadata);
        return document;
    }
}
