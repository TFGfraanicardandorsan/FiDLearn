package com.fadd.models;

import org.hibernate.annotations.TenantId;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import com.fadd.enums.QuestionType;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "questions", uniqueConstraints = @UniqueConstraint(name = "uk_questions_tenant_hash", columnNames = {"tenant_id", "hash"}))
public class Question {

    /** Institución propietaria (multi-tenant). Hibernate la asigna al guardar y filtra por ella al consultar. */
    @TenantId
    @Column(name = "tenant_id", nullable = false, updatable = false, length = 64)
    private String tenantId;

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private QuestionType type;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String text;

    @ElementCollection
    @CollectionTable(name = "question_options", joinColumns = @JoinColumn(name = "question_id"))
    @Column(name = "option_text", columnDefinition = "TEXT")
    private List<String> options = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "question_correct_answers", joinColumns = @JoinColumn(name = "question_id"))
    @Column(name = "answer_text", columnDefinition = "TEXT")
    private List<String> correctAnswers = new ArrayList<>();

    @Column(name = "topic")
    private String topic;

    @Column(name = "source")
    private String source;

    @Column(name = "hash", nullable = false, length = 64)
    private String hash;

    @JsonIgnore
    @ManyToMany(mappedBy = "questions")
    private Set<QuestionBank> questionBanks = new HashSet<>();
}
