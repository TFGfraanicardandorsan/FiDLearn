package com.fadd.dto;

import com.fadd.enums.CursoAcademico;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class GradoSummaryDTO {
    private Long id;
    private String nombre;
    private CursoAcademico cursoAcademico;
    private String centroImparticion;
}
