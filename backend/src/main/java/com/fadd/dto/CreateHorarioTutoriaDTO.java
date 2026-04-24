package com.fadd.dto;

import jakarta.validation.constraints.NotNull;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public class CreateHorarioTutoriaDTO {

    public String titulo;

    @NotNull(message = "Debes especificar al menos un día de la semana")
    public List<DayOfWeek> diasSemana;

    @NotNull
    public LocalTime horaInicio;

    @NotNull
    public LocalTime horaFin;

    @NotNull
    public LocalDate fechaInicio;

    @NotNull
    public LocalDate fechaFin;

    /** Optional — if null, students may book the entire window */
    public Integer duracionMaximaMinutos;

    @NotNull
    public Long asignaturaId;
}
