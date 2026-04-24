package com.fadd.dto;

import com.fadd.models.Salas.EstadoSala;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
public class SalaDTO {

    private Long id;
    private String salaId;
    private String titulo;
    private EstadoSala estado;
    private Integer capacidad;
    private Double porcentajeActivo;
    private Boolean esSalaProfesor;
    private String jitsiRoom;
    private LocalDateTime horaInicio;
    private LocalDateTime horaFin;
    private UsuarioDTO profesor;
    private UsuarioDTO moderador;
    private List<SalaAsignacionDTO> asignaciones;
}
