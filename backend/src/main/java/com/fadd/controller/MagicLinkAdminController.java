package com.fadd.controller;

import com.fadd.dto.MagicLinkIssueRequest;
import com.fadd.dto.MagicLinkIssueResponse;
import com.fadd.service.MagicLinkService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/magic-links")
public class MagicLinkAdminController {

    private final MagicLinkService magicLinkService;

    public MagicLinkAdminController(MagicLinkService magicLinkService) {
        this.magicLinkService = magicLinkService;
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<MagicLinkIssueResponse> issue(@Valid @RequestBody MagicLinkIssueRequest request,
                                                        Authentication authentication,
                                                        HttpServletRequest httpRequest) {
        String createdBy = authentication != null ? authentication.getName() : "system";
        String ipAddress = httpRequest.getRemoteAddr();
        return ResponseEntity.ok(magicLinkService.issueMagicLink(request, createdBy, ipAddress));
    }
}
