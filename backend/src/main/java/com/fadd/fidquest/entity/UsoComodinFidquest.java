package com.fadd.fidquest.entity;

import org.hibernate.annotations.TenantId;

import com.fadd.fidquest.enums.TipoComodinFidquest;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "fidquest_usos_comodin", uniqueConstraints = {
    @UniqueConstraint(name = "uk_fidquest_uso_comodin_partida_tipo", columnNames = {"partida_id", "tipo"})
})
public class UsoComodinFidquest {

    /** Institución propietaria (multi-tenant). Hibernate la asigna al guardar y filtra por ella al consultar. */
    @TenantId
    @Column(name = "tenant_id", nullable = false, updatable = false, length = 64)
    private String tenantId;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "partida_id", nullable = false)
    private PartidaFidquest partida;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "pregunta_id", nullable = false)
    private PreguntaFidquest pregunta;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo", nullable = false, length = 30)
    private TipoComodinFidquest tipo;

    @Column(name = "fecha_uso", nullable = false)
    private LocalDateTime fechaUso;

    @Column(name = "efecto_json", columnDefinition = "TEXT")
    private String efectoJson;

    @PrePersist
    public void prePersist() {
        if (fechaUso == null) {
            fechaUso = LocalDateTime.now();
        }
    }
}