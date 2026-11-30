package com.fadd.fidquest.entity;

import org.hibernate.annotations.TenantId;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "fidquest_opciones_pregunta", uniqueConstraints = {
    @UniqueConstraint(name = "uk_fidquest_opcion_pregunta_indice", columnNames = {"pregunta_id", "indice"})
})
public class OpcionPreguntaFidquest {

    /** Institución propietaria (multi-tenant). Hibernate la asigna al guardar y filtra por ella al consultar. */
    @TenantId
    @Column(name = "tenant_id", nullable = false, updatable = false, length = 64)
    private String tenantId;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "pregunta_id", nullable = false)
    private PreguntaFidquest pregunta;

    @Column(name = "indice", nullable = false)
    private Integer indice;

    @Column(name = "etiqueta", nullable = false, length = 5)
    private String etiqueta;

    @Column(name = "texto", nullable = false, columnDefinition = "TEXT")
    private String texto;
}