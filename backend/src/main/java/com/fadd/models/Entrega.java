package com.fadd.models;

import org.hibernate.annotations.TenantId;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Entrega (Submission) for a Tarea — like Blackboard assignment submissions.
 */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "entregas", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"tarea_id", "estudiante_id"})
})
public class Entrega {

    /** Institución propietaria (multi-tenant). Hibernate la asigna al guardar y filtra por ella al consultar. */
    @TenantId
    @Column(name = "tenant_id", nullable = false, updatable = false, length = 64)
    private String tenantId;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 4000)
    private String contenido;

    @Column(name = "url_adjunto")
    private String urlAdjunto;

    @Column(name = "fecha_entrega", nullable = false)
    private LocalDateTime fechaEntrega = LocalDateTime.now();

    @Column(name = "calificacion")
    private Double calificacion;

    @Column(name = "comentario_profesor", length = 2000)
    private String comentarioProfesor;

    @ManyToOne
    @JoinColumn(name = "tarea_id", nullable = false)
    private Tarea tarea;

    @ManyToOne
    @JoinColumn(name = "estudiante_id", nullable = false)
    private Persona estudiante;
}
