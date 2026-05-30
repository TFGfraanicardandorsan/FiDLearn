package com.fadd.models;

import com.fadd.enums.UsageEventType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "usage_events", indexes = {
    @Index(name = "idx_usage_events_user", columnList = "persona_id"),
    @Index(name = "idx_usage_events_session", columnList = "session_id"),
    @Index(name = "idx_usage_events_campaign", columnList = "campaign"),
    @Index(name = "idx_usage_events_created_at", columnList = "created_at")
})
public class UsageEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "persona_id", nullable = false)
    private Persona persona;

    @Column(name = "username", nullable = false, length = 120)
    private String username;

    @Column(name = "campaign", length = 64)
    private String campaign;

    @Column(name = "session_id", nullable = false, length = 64)
    private String sessionId;

    @Enumerated(EnumType.STRING)
    @Column(name = "event_type", nullable = false, length = 32)
    private UsageEventType eventType;

    @Column(name = "quiz_id")
    private Long quizId;

    @Column(name = "partida_id")
    private Long partidaId;

    @Column(name = "question_ref", length = 120)
    private String questionRef;

    @Column(name = "answer", length = 200)
    private String answer;

    @Column(name = "is_correct")
    private Boolean isCorrect;

    @Column(name = "response_time_ms")
    private Long responseTimeMs;

    @Column(name = "metadata", length = 2000)
    private String metadata;

    @Column(name = "ip_address", length = 64)
    private String ipAddress;

    @Column(name = "user_agent", length = 512)
    private String userAgent;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();
}
