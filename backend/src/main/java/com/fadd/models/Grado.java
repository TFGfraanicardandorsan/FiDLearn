package com.fadd.models;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import com.fadd.enums.CursoAcademico;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "grados")
public class Grado {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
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
