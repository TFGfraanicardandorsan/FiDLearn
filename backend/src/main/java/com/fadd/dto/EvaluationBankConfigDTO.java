package com.fadd.dto;

import lombok.Data;

import java.util.UUID;

@Data
public class EvaluationBankConfigDTO {
    private UUID id;
    private UUID questionBankId;
    private Integer questionCount;
}
