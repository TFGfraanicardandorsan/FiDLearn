package com.fadd.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MagicLinkIssueRequest {

    @NotBlank
    @Pattern(regexp = "^[a-z0-9-]{3,64}$")
    private String campaign;
}
