package com.fadd.dto;

import com.fadd.enums.UsageEventType;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.Instant;
import java.util.Map;

@Data
@AllArgsConstructor
public class UsageSummaryResponse {
    private String campaign;
    private Instant from;
    private Instant to;
    private long totalEvents;
    private long uniqueUsers;
    private Map<UsageEventType, Long> counts;
}
