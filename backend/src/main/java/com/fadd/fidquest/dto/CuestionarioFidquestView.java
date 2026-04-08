package com.fadd.fidquest.dto;

import com.fadd.fidquest.enums.DificultadFidquest;

import java.time.LocalDateTime;

public record CuestionarioFidquestView(
        Long id,
        Long documentoId,
        String titulo,
        DificultadFidquest dificultadObjetivo,
        Integer totalPreguntasObjetivo,
        Integer totalPreguntasGeneradas,
        Boolean activo,
        LocalDateTime fechaGeneracion
) {
}