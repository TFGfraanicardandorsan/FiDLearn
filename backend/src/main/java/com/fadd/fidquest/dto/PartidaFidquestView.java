package com.fadd.fidquest.dto;

import com.fadd.fidquest.ai.dto.FidquestQuestionView;
import com.fadd.fidquest.enums.EstadoPartidaFidquest;
import com.fadd.fidquest.enums.TipoComodinFidquest;

import java.time.LocalDateTime;
import java.util.List;

public record PartidaFidquestView(
        Long partidaId,
        Long cuestionarioId,
        Long documentoId,
        Long asignaturaId,
        EstadoPartidaFidquest estado,
        Integer nivelActual,
        Integer preguntaActualNumero,
        Integer puntosAcumulados,
        Integer puntosFinales,
        Integer multiplicadorActual,
        Integer totalPreguntas,
        Integer preguntasRestantes,
        FidquestQuestionView preguntaActual,
        LocalDateTime fechaInicio,
        LocalDateTime fechaFin,
        Integer comodinesUsados,
        List<TipoComodinFidquest> comodinesUsadosTipos
) {
}