package com.fadd.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
public class SalaTokenResponse {

    private String token;
    private Instant expiraEn;
    private String roomId;
    private String jitsiRoom;
    private Long salaId;
    private boolean moderador;
}
