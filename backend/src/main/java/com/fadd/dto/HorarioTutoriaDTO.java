package com.fadd.dto;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public class HorarioTutoriaDTO {
    public Long id;
    public String titulo;
    public List<DayOfWeek> diasSemana;
    public LocalTime horaInicio;
    public LocalTime horaFin;
    public LocalDate fechaInicio;
    public LocalDate fechaFin;
    public Integer duracionMaximaMinutos;
    public Long asignaturaId;
    public String asignaturaNombre;
    public Long profesorId;
    public String profesorNombre;
    public List<SolicitudTutoriaDTO> solicitudes;
}
