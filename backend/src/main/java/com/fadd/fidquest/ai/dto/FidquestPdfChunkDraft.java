package com.fadd.fidquest.ai.dto;

import com.fadd.fidquest.enums.DificultadFidquest;

public record FidquestPdfChunkDraft(
        String texto,
        Integer paginaInicio,
        Integer paginaFin,
        Integer tokensEstimados,
        DificultadFidquest dificultadEstimada
) {
}