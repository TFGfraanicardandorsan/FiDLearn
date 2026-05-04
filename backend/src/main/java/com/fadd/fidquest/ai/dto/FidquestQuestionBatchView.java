package com.fadd.fidquest.ai.dto;

import java.util.List;

public record FidquestQuestionBatchView(
        List<FidquestQuestionView> preguntas
) {
}