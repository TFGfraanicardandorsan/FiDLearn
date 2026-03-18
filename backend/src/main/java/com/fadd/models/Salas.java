package com.fadd.models;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "salas",
       uniqueConstraints = @UniqueConstraint(columnNames = {"sala_id"}))
public class Salas {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "sala_id", nullable = false, length = 100, unique = true)
    private String roomId = UUID.randomUUID().toString();

    @Column(name = "titulo")
    private String titulo;

    @Column(name = "estado", nullable = false)
    @Enumerated(EnumType.STRING)
    private EstadoSala estado = EstadoSala.CREADA;

    @Column(name = "porcentaje_activo")
    private Double porcentajeActivo;

    @Column(name = "capacidad")
    private Integer capacidad;

    @Column(name = "hora_inicio")
    private LocalDateTime horaInicio;

    @Column(name = "hora_fin")
    private LocalDateTime horaFin;

    @Column(name = "aula_virtual")
    private String aulaVirtual;

    @Column(name = "jitsi_room")
    private String jitsiRoom;

    @Column(name = "esSalaProfesor", nullable = false)
    private Boolean esSalaProfesor = false;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "asignatura_id", nullable = false)
    private Asignatura asignatura;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "profesor_id")
    private Persona profesor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "grupo_id")
    private Grupo grupo;

    public enum EstadoSala {
        CREADA,
        ABIERTA,
        CERRADA
    }
}