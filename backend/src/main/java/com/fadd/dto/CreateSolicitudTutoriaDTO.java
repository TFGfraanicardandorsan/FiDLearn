package com.fadd.dto;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalTime;

public class CreateSolicitudTutoriaDTO {

    @NotNull
    public Long horarioId;

    @NotNull
    public LocalDate fecha;

    @NotNull
    public LocalTime horaInicio;

    @NotNull
    public LocalTime horaFin;
}
