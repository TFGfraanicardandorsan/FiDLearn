package com.fadd.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class IncidenciaComentarioDTO {
    private Long id;
    private String comentario;
    private Long creadorId;
    private String creadorNombre;
    private LocalDateTime createdAt;
}
