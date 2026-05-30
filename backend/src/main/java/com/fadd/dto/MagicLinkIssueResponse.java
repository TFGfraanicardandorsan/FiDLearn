package com.fadd.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.Instant;

@Data
@AllArgsConstructor
public class MagicLinkIssueResponse {
    private String token;
    private String link;
    private String campaign;
    private Instant expiresAt;
}
