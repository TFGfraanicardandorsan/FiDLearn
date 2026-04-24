package com.fadd.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public class SolicitudTutoriaDTO {
    public Long id;
    public LocalDate fecha;
    public LocalTime horaInicio;
    public LocalTime horaFin;
    public String estado;
    public Long horarioId;
    public Long estudianteId;
    public String estudianteNombre;
    public Long profesorId;
    public String profesorNombre;
    public Long asignaturaId;
    public String asignaturaNombre;
    public LocalDateTime createdAt;
}
