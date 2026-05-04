package com.fadd.fidquest.dto;

import com.fadd.fidquest.enums.TipoComodinFidquest;

import java.util.Map;

public record ComodinPartidaFidquestView(
        PartidaFidquestView partida,
        TipoComodinFidquest tipo,
        Map<String, Object> efecto
) {
}