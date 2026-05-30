package com.fadd.controller;

import com.fadd.dto.UsageEventRequest;
import com.fadd.service.UsageEventService;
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
@RequestMapping("/api/usage/events")
public class UsageEventController {

    private final UsageEventService usageEventService;

    public UsageEventController(UsageEventService usageEventService) {
        this.usageEventService = usageEventService;
    }

    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR','ESTUDIANTE')")
    @PostMapping
    public ResponseEntity<Void> recordEvent(@Valid @RequestBody UsageEventRequest request,
                                            Authentication authentication,
                                            HttpServletRequest httpRequest) {
        String username = authentication.getName();
        String ipAddress = httpRequest.getRemoteAddr();
        String userAgent = httpRequest.getHeader("User-Agent");
        usageEventService.recordEvent(request, username, ipAddress, userAgent);
        return ResponseEntity.noContent().build();
    }
}
