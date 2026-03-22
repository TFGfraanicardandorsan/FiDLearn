package com.fadd.dto;

import com.fadd.models.Incidencia;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class IncidenciaDTO {
    private Long id;
    private String titulo;
    private String descripcion;
    private Incidencia.Status status;
    private Incidencia.Priority priority;
    private String etiquetas;
    private Long creadorId;
    private String creadorNombre;
    private String creadorUsername;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    private List<IncidenciaComentarioDTO> comentarios;
    private List<IncidenciaAdjuntoDTO> adjuntos;
}
