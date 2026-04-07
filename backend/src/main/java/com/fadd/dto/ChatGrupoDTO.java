package com.fadd.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ChatGrupoDTO {
    private Long id;
    private String nombre;
    private Long asignaturaId;
    private String asignaturaNombre;
    private Long creadorId;
    private String creadorNombre;
    private String fechaCreacion;
    private List<UsuarioGrupoDTO> miembros;
    
    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class UsuarioGrupoDTO {
        private Long id;
        private String nombreCompleto;
        private String avatar;
    }
}
