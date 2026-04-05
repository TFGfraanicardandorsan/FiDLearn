package com.fadd.dto;

import com.fadd.models.AsignacionSalas.EstadoAsignacion;
import com.fadd.models.Usuarios;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
public class SalaAsignacionDTO {

    private Long personaId;
    private String personaNombre;
    private Usuarios.Role rol;
    private EstadoAsignacion estado;
    private boolean moderador;
    private Instant asignadoEn;
}
