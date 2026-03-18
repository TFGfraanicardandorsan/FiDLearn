package com.fadd.models;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "asignacion_salas", uniqueConstraints = @UniqueConstraint(columnNames = { "sala_id", "persona_id" }))
public class AsignacionSalas {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sala_id", nullable = false)
    private Salas sala;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "persona_id", nullable = false)
    private Persona persona;

    @Column(name = "rol", nullable = false)
    @Enumerated(EnumType.STRING)
    private Usuarios.Role rol;

    @Column(name = "estado", nullable = false)
    @Enumerated(EnumType.STRING)
    private EstadoAsignacion estado = EstadoAsignacion.PENDIENTE;

    @Column(name = "asignado_en")
    private Instant asignadoEn = Instant.now();

    @Column(name = "moderador", nullable = false)
    private boolean moderador = false;

    public enum EstadoAsignacion {
        PENDIENTE,
        UNIDO,
        ABANDONADO
    }
}
