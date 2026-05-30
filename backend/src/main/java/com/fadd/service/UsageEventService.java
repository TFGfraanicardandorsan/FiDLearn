package com.fadd.service;

import com.fadd.dto.UsageEventRequest;
import com.fadd.dto.UsageEventView;
import com.fadd.dto.UsageSummaryResponse;
import com.fadd.enums.UsageEventType;
import com.fadd.models.MagicLinkToken;
import com.fadd.models.Persona;
import com.fadd.models.UsageEvent;
import com.fadd.repository.MagicLinkTokenRepository;
import com.fadd.repository.PersonaRepository;
import com.fadd.repository.UsageEventRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.time.Duration;
import java.time.Instant;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class UsageEventService {

    private final UsageEventRepository usageEventRepository;
    private final PersonaRepository personaRepository;
    private final MagicLinkTokenRepository magicLinkTokenRepository;

    public UsageEventService(UsageEventRepository usageEventRepository,
                             PersonaRepository personaRepository,
                             MagicLinkTokenRepository magicLinkTokenRepository) {
        this.usageEventRepository = usageEventRepository;
        this.personaRepository = personaRepository;
        this.magicLinkTokenRepository = magicLinkTokenRepository;
    }

    @Transactional
    public void recordEvent(UsageEventRequest request, String username, String ipAddress, String userAgent) {
        Persona persona = personaRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));

        UsageEvent event = new UsageEvent();
        event.setPersona(persona);
        event.setUsername(username);
        event.setSessionId(request.getSessionId().trim());
        event.setEventType(request.getEventType());
        event.setQuizId(request.getQuizId());
        event.setPartidaId(request.getPartidaId());
        event.setQuestionRef(request.getQuestionRef());
        event.setAnswer(request.getAnswer());
        event.setIsCorrect(request.getIsCorrect());
        event.setResponseTimeMs(request.getResponseTimeMs());
        event.setMetadata(request.getMetadata());
        event.setIpAddress(ipAddress);
        event.setUserAgent(userAgent);

        String campaign = normalizeCampaign(request.getCampaign());
        if (campaign == null) {
            Optional<MagicLinkToken> magicLinkToken =
                    magicLinkTokenRepository.findTopByUsedByOrderByUsedAtDesc(username);
            magicLinkToken.map(MagicLinkToken::getCampaign).ifPresent(event::setCampaign);
        } else {
            event.setCampaign(campaign);
        }

        usageEventRepository.save(event);
    }

        public List<UsageEventView> getEvents(String campaign, Instant from, Instant to, int limit) {
        Instant fromInstant = from != null ? from : Instant.now().minus(Duration.ofDays(7));
        Instant toInstant = to != null ? to : Instant.now();
        int safeLimit = Math.max(1, Math.min(limit, 500));
        Pageable pageable = PageRequest.of(0, safeLimit, Sort.by(Sort.Direction.DESC, "createdAt"));

        List<UsageEvent> events = campaign == null || campaign.isBlank()
            ? usageEventRepository.findByCreatedAtBetween(fromInstant, toInstant, pageable)
            : usageEventRepository.findByCampaignIgnoreCaseAndCreatedAtBetween(
                campaign.trim(), fromInstant, toInstant, pageable);

        return events.stream()
            .map(event -> new UsageEventView(
                event.getId(),
                event.getUsername(),
                event.getCampaign(),
                event.getSessionId(),
                event.getEventType(),
                event.getQuizId(),
                event.getPartidaId(),
                event.getQuestionRef(),
                event.getAnswer(),
                event.getIsCorrect(),
                event.getResponseTimeMs(),
                event.getMetadata(),
                event.getCreatedAt()
            ))
            .toList();
        }

        public UsageSummaryResponse getSummary(String campaign, Instant from, Instant to) {
        Instant fromInstant = from != null ? from : Instant.now().minus(Duration.ofDays(7));
        Instant toInstant = to != null ? to : Instant.now();
        String campaignValue = campaign != null && !campaign.isBlank() ? campaign.trim() : null;

        long totalEvents = campaignValue == null
            ? usageEventRepository.countByCreatedAtBetween(fromInstant, toInstant)
            : usageEventRepository.countByCampaignIgnoreCaseAndCreatedAtBetween(campaignValue, fromInstant, toInstant);

        long uniqueUsers = campaignValue == null
            ? usageEventRepository.countDistinctUsernameByCreatedAtBetween(fromInstant, toInstant)
            : usageEventRepository.countDistinctUsernameByCampaignIgnoreCaseAndCreatedAtBetween(campaignValue, fromInstant, toInstant);

        Map<UsageEventType, Long> counts = new EnumMap<>(UsageEventType.class);
        for (UsageEventType type : UsageEventType.values()) {
            long value = campaignValue == null
                ? usageEventRepository.countByEventTypeAndCreatedAtBetween(type, fromInstant, toInstant)
                : usageEventRepository.countByEventTypeAndCampaignIgnoreCaseAndCreatedAtBetween(
                    type, campaignValue, fromInstant, toInstant);
            counts.put(type, value);
        }

        return new UsageSummaryResponse(campaignValue, fromInstant, toInstant, totalEvents, uniqueUsers, counts);
        }

    private String normalizeCampaign(String campaign) {
        if (campaign == null || campaign.isBlank()) {
            return null;
        }
        return campaign.trim().toLowerCase();
    }
}
