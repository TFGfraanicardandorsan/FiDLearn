package com.fadd.fidquest.ai.dto;

import java.util.List;

public record FidquestQuestionDraft(
        String pregunta,
        List<FidquestQuestionOptionDraft> opciones,
        String correcta,
        String explicacion
) {
}
