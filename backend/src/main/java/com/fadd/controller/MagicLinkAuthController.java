package com.fadd.controller;

import com.fadd.dto.AuthResponse;
import com.fadd.dto.MagicLinkVerifyRequest;
import com.fadd.service.MagicLinkService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth/magic")
public class MagicLinkAuthController {

    private final MagicLinkService magicLinkService;

    public MagicLinkAuthController(MagicLinkService magicLinkService) {
        this.magicLinkService = magicLinkService;
    }

    @PostMapping("/verify")
    public ResponseEntity<AuthResponse> verify(@Valid @RequestBody MagicLinkVerifyRequest request,
                                               HttpServletRequest httpRequest) {
        String ipAddress = httpRequest.getRemoteAddr();
        return ResponseEntity.ok(magicLinkService.verifyMagicLink(request.getToken(), ipAddress));
    }
}
