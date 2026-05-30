package com.fadd.dto;

import com.fadd.enums.UsageEventType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UsageEventRequest {

    @NotNull
    private UsageEventType eventType;

    @NotBlank
    @Size(max = 64)
    private String sessionId;

    @Pattern(regexp = "^[a-z0-9-]{3,64}$", message = "campaign invalida")
    private String campaign;

    private Long quizId;

    private Long partidaId;

    @Size(max = 120)
    private String questionRef;

    @Size(max = 200)
    private String answer;

    private Boolean isCorrect;

    private Long responseTimeMs;

    @Size(max = 2000)
    private String metadata;
}
