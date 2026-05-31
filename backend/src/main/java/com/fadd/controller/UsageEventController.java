package com.fadd.controller;

import com.fadd.dto.UsageEventRequest;
import com.fadd.dto.UsageDashboardMetricsResponse;
import com.fadd.dto.UsageEventView;
import com.fadd.dto.UsageSummaryResponse;
import com.fadd.service.UsageEventService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.time.Instant;
import java.time.format.DateTimeParseException;
import java.util.List;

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

    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR')")
    @GetMapping
    public ResponseEntity<List<UsageEventView>> getEvents(@RequestParam(required = false) String campaign,
                                                          @RequestParam(required = false) String sessionId,
                                                          @RequestParam(required = false) Long partidaId,
                                                          @RequestParam(required = false) String from,
                                                          @RequestParam(required = false) String to,
                                                          @RequestParam(defaultValue = "200") int limit) {
        return ResponseEntity.ok(usageEventService.getEvents(
                campaign,
                sessionId,
                partidaId,
                parseInstant(from),
                parseInstant(to),
                limit));
    }

    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR')")
    @GetMapping("/summary")
    public ResponseEntity<UsageSummaryResponse> getSummary(@RequestParam(required = false) String campaign,
                                                           @RequestParam(required = false) String from,
                                                           @RequestParam(required = false) String to) {
        return ResponseEntity.ok(usageEventService.getSummary(campaign, parseInstant(from), parseInstant(to)));
    }

    @PreAuthorize("hasAnyRole('ADMIN','PROFESOR')")
    @GetMapping("/dashboard")
    public ResponseEntity<UsageDashboardMetricsResponse> getDashboardMetrics(@RequestParam(required = false) String campaign,
                                                                             @RequestParam(required = false) String from,
                                                                             @RequestParam(required = false) String to) {
        return ResponseEntity.ok(usageEventService.getDashboardMetrics(campaign, parseInstant(from), parseInstant(to)));
    }

    private Instant parseInstant(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return Instant.parse(value.trim());
        } catch (DateTimeParseException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Formato de fecha invalido (ISO-8601)");
        }
    }
}
