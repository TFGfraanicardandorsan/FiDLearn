package com.fadd.fidquest.ai.dto;

import java.util.List;

public record FidquestQuestionView(
        String pregunta,
        List<FidquestQuestionOptionView> opciones,
        String explicacion
) {
}