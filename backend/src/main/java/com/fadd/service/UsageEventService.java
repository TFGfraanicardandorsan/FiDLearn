package com.fadd.service;

import com.fadd.dto.UsageEventRequest;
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

    private String normalizeCampaign(String campaign) {
        if (campaign == null || campaign.isBlank()) {
            return null;
        }
        return campaign.trim().toLowerCase();
    }
}
