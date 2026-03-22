package com.fadd.dto;

import com.fadd.models.Incidencia;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.util.List;

@Data
public class CreateIncidenciaDTO {
    @NotBlank
    private String titulo;

    @NotBlank
    private String descripcion;

    private Incidencia.Priority priority;
    private String etiquetas;
    
    // To handle file uploads if we pass DTOs or we can just handle attachments via controller as files
    private List<IncidenciaAdjuntoDTO> adjuntos;
}
