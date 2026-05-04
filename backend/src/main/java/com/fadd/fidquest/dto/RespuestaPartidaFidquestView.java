package com.fadd.fidquest.dto;

import com.fadd.fidquest.ai.dto.FidquestQuestionView;

public record RespuestaPartidaFidquestView(
        PartidaFidquestView partida,
        boolean correcta,
        Integer puntosOtorgados,
        Long tiempoRespuestaMs,
        String explicacion,
        FidquestQuestionView siguientePregunta
) {
}