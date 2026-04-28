package com.fadd.fidquest.dto;

public record CrearCuestionarioFidquestRequest(
        Long documentoId,
        String titulo,
        Integer totalPreguntasObjetivo
) {
}