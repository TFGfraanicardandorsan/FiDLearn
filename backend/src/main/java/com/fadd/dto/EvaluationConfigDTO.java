package com.fadd.dto;

import lombok.Data;

import java.util.List;
import java.util.UUID;

@Data
public class EvaluationConfigDTO {
    private UUID id;
    private Integer totalQuestions;
    private Boolean useQuestionBank;
    private Boolean randomMode;
    private List<EvaluationBankConfigDTO> bankConfigs;
}
