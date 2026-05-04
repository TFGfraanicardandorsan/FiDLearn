package com.fadd.fidquest.ai.dto;

import com.fadd.fidquest.enums.EstadoProcesamientoDocumentoFidquest;
import com.fadd.fidquest.enums.EstadoIndexacionFidquest;

public record FidquestDocumentoIngestaResponse(
        Long documentoId,
        String nombreOriginal,
        Integer numeroPaginas,
        Integer chunksGenerados,
        EstadoProcesamientoDocumentoFidquest estadoProcesamiento,
        EstadoIndexacionFidquest estadoIndexacion,
        boolean duplicado
) {
}