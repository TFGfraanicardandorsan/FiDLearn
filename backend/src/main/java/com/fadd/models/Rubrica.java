package com.fadd.models;

import org.hibernate.annotations.TenantId;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "rubricas")
public class Rubrica {

    /** Institución propietaria (multi-tenant). Hibernate la asigna al guardar y filtra por ella al consultar. */
    @TenantId
    @Column(name = "tenant_id", nullable = false, updatable = false, length = 64)
    private String tenantId;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false)
    private String nombre;

    @Column(length = 1000)
    private String descripcion;

    @OneToOne
    @JoinColumn(name = "tarea_id")
    private Tarea tarea;

    @OneToMany(cascade = CascadeType.ALL, mappedBy = "rubrica", orphanRemoval = true)
    @OrderBy("orden ASC")
    private List<CriterioRubrica> criterios = new ArrayList<>();
}
