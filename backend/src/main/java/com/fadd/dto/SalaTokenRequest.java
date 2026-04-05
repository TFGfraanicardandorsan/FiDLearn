package com.fadd.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class SalaTokenRequest {

    @NotNull
    private Long salaId;

    @NotNull
    private Long personaId;

    private String ipSolicitada;
}
