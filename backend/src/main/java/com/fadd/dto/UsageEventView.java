package com.fadd.dto;

import com.fadd.enums.UsageEventType;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.Instant;

@Data
@AllArgsConstructor
public class UsageEventView {
    private Long id;
    private String username;
    private String campaign;
    private String sessionId;
    private UsageEventType eventType;
    private Long quizId;
    private Long partidaId;
    private String questionRef;
    private String answer;
    private Boolean isCorrect;
    private Long responseTimeMs;
    private String metadata;
    private Instant createdAt;
}
