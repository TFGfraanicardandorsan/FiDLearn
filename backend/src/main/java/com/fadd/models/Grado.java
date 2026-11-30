package com.fadd.models;

import org.hibernate.annotations.TenantId;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import com.fadd.enums.CursoAcademico;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "grados", uniqueConstraints = @UniqueConstraint(name = "uk_grados_tenant_nombre", columnNames = {"tenant_id", "nombre"}))
public class Grado {

    /** Institución propietaria (multi-tenant). Hibernate la asigna al guardar y filtra por ella al consultar. */
    @TenantId
    @Column(name = "tenant_id", nullable = false, updatable = false, length = 64)
    private String tenantId;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nombre;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private CursoAcademico cursoAcademico;

    @Column(length = 255)
    private String centroImparticion;

    /** Coordinador del grado (solo un profesor puede serlo) */
    @ManyToOne
    @JoinColumn(name = "coordinador_id")
    private Usuarios coordinador;
}
