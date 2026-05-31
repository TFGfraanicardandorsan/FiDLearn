package com.fadd.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.Instant;

@Data
@AllArgsConstructor
public class UsageDashboardMetricsResponse {
    private String campaign;
    private Instant from;
    private Instant to;
    private long sessionsStarted;
    private long quizzesStarted;
    private long quizzesFinished;
    private double activationRate;
    private double completionRate;
    private double dropOffRate;
}
