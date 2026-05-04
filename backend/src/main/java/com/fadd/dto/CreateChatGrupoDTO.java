package com.fadd.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import java.util.List;

@Data
public class CreateChatGrupoDTO {
    
    @NotBlank(message = "El nombre del grupo no puede estar vacío")
    @Size(max = 255)
    private String nombre;
    
    @NotNull(message = "La asignatura es obligatoria")
    private Long asignaturaId;
    
    @NotNull(message = "Debe añadir al menos un miembro (además de usted)")
    @Size(min = 1, message = "Debe incluir al menos un miembro en la lista")
    private List<Long> miembroIds;
}
