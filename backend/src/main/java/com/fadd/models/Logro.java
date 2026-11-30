package com.fadd.models;

import org.hibernate.annotations.TenantId;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.util.HashSet;
import java.util.Set;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "logros", uniqueConstraints = @UniqueConstraint(name = "uk_logros_tenant_codigo", columnNames = {"tenant_id", "codigo"}))
public class Logro {

    /** Institución propietaria (multi-tenant). Hibernate la asigna al guardar y filtra por ella al consultar. */
    @TenantId
    @Column(name = "tenant_id", nullable = false, updatable = false, length = 64)
    private String tenantId;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false)
    private String codigo;

    @NotBlank
    @Column(nullable = false)
    private String nombre;

    @Column(length = 1000)
    private String descripcion;

    @Column(nullable = false)
    private String icono = "🏆";

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CategoriaLogro categoria = CategoriaLogro.ACADEMICO;

    /** Condition value (e.g., number of submissions needed) */
    @Column(name = "valor_objetivo")
    private Integer valorObjetivo = 1;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "asignatura_id")
    private Asignatura asignatura;
    @OneToMany(mappedBy = "logro", cascade = CascadeType.ALL, orphanRemoval = true)
    private Set<PersonaLogro> personaLogros = new HashSet<>();

    public enum CategoriaLogro {
        ACADEMICO,
        SOCIAL,
        ASISTENCIA,
        ESPECIAL
    }
}
