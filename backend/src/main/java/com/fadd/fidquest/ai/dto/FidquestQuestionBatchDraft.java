package com.fadd.fidquest.ai.dto;

import java.util.List;

public record FidquestQuestionBatchDraft(
        List<FidquestQuestionDraft> preguntas
) {
}
