package com.fadd.models;

import org.hibernate.annotations.TenantId;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "evaluation_configs")
public class EvaluationConfig {

    /** Institución propietaria (multi-tenant). Hibernate la asigna al guardar y filtra por ella al consultar. */
    @TenantId
    @Column(name = "tenant_id", nullable = false, updatable = false, length = 64)
    private String tenantId;

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(name = "total_questions", nullable = false)
    private Integer totalQuestions;

    @Column(name = "use_question_bank", nullable = false)
    private Boolean useQuestionBank = false;

    @Column(name = "random_mode", nullable = false)
    private Boolean randomMode = false;

    @JsonIgnore
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tarea_id", nullable = false, unique = true)
    private Tarea tarea;

    @OneToMany(mappedBy = "evaluationConfig", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<EvaluationBankConfig> bankConfigs = new ArrayList<>();

    public void addBankConfig(EvaluationBankConfig config) {
        bankConfigs.add(config);
        config.setEvaluationConfig(this);
    }

    public void removeBankConfig(EvaluationBankConfig config) {
        bankConfigs.remove(config);
        config.setEvaluationConfig(null);
    }
}
