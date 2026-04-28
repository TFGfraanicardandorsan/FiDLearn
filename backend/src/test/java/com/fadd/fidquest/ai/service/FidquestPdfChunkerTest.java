package com.fadd.fidquest.ai.service;

import com.fadd.fidquest.ai.config.FidquestIngestionProperties;
import com.fadd.fidquest.ai.dto.FidquestPdfPageDraft;
import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
class FidquestPdfChunkerTest {

    @Test
    void splitsPagesIntoTokenAwareChunks() {
        FidquestIngestionProperties properties = new FidquestIngestionProperties();
        properties.setMaxChunkTokens(5);
        properties.setChunkOverlapTokens(1);

        FidquestPdfChunker chunker = new FidquestPdfChunker(properties);
        List<?> chunks = chunker.split(List.of(
                new FidquestPdfPageDraft(1, "Primera frase. Segunda frase. Tercera frase."),
                new FidquestPdfPageDraft(2, "Cuarta frase. Quinta frase. Sexta frase.")
        ));

        assertEquals(1, chunks.size());
        var firstChunk = (com.fadd.fidquest.ai.dto.FidquestPdfChunkDraft) chunks.get(0);
        assertFalse(firstChunk.texto().contains("  "));
        assertFalse(firstChunk.texto().isBlank());
    }
}