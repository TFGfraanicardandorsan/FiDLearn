package com.fadd.fidquest.dto;

import java.time.LocalDateTime;

public record CuestionarioFidquestView(
        Long id,
        Long documentoId,
        String titulo,
        Integer totalPreguntasObjetivo,
        Integer totalPreguntasGeneradas,
        Boolean activo,
        LocalDateTime fechaGeneracion
) {
}