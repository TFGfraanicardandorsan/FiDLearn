package com.fadd.fidquest.ai.dto;

public record FidquestPdfChunkDraft(
        String texto,
        Integer paginaInicio,
        Integer paginaFin,
        Integer tokensEstimados
) {
}