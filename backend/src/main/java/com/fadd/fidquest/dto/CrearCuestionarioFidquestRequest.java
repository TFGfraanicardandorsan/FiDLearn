package com.fadd.fidquest.dto;

import com.fadd.fidquest.enums.DificultadFidquest;

public record CrearCuestionarioFidquestRequest(
        Long documentoId,
        String titulo,
        DificultadFidquest dificultadObjetivo,
        Integer totalPreguntasObjetivo
) {
}