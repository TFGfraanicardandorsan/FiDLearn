package com.fadd.fidquest.dto;

import com.fadd.fidquest.enums.EstadoIndexacionFidquest;
import com.fadd.fidquest.enums.EstadoProcesamientoDocumentoFidquest;

import java.time.LocalDateTime;

public record FidquestDocumentoStatusView(
        Long documentoId,
        String nombreOriginal,
        EstadoProcesamientoDocumentoFidquest estadoProcesamiento,
        EstadoIndexacionFidquest estadoIndexacion,
        Integer chunksGenerados,
        Integer cuestionariosActivos,
        Long cuestionarioActivoId,
        String cuestionarioActivoTitulo,
        LocalDateTime fechaSubida,
        LocalDateTime fechaProcesado
) {
}