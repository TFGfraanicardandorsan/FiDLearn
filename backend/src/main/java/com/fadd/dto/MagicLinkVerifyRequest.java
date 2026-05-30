package com.fadd.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MagicLinkVerifyRequest {

    @NotBlank
    private String token;
}
