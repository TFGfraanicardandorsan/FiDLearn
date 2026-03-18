package com.fadd.dto;

import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
public class SalaCreateRequestDTO {

    @NotNull
    private Long asignaturaId;

    @NotNull
    private Long profesorId;

    @NotNull
    @DecimalMin("0.0")
    @DecimalMax("100.0")
    private Double porcentajeSalas;

    @Min(1)
    private Integer alumnosEstimados;

    @NotNull
    private LocalDateTime horaInicio;

    @NotNull
    private LocalDateTime horaFin;

    private String tituloBase;

    private Integer capacidadPorSala;

    private Boolean crearSalaProfesor = true;

    private Boolean crearSalasEstudio = true;
}
