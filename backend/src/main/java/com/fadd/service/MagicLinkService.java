package com.fadd.service;

import com.fadd.dto.AuthResponse;
import com.fadd.dto.MagicLinkIssueRequest;
import com.fadd.dto.MagicLinkIssueResponse;
import com.fadd.models.MagicLinkToken;
import com.fadd.models.Persona;
import com.fadd.models.Usuarios;
import com.fadd.repository.MagicLinkTokenRepository;
import com.fadd.repository.PersonaRepository;
import com.fadd.repository.UsuarioRepository;
import com.fadd.security.JwtUtil;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.List;
import java.util.UUID;
import java.util.regex.Pattern;

@Service
public class MagicLinkService {

    private static final Pattern CAMPAIGN_PATTERN = Pattern.compile("^[a-z0-9-]{3,64}$");

    private final MagicLinkTokenRepository magicLinkTokenRepository;
    private final PersonaRepository personaRepository;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuditService auditService;
    private final SecureRandom secureRandom = new SecureRandom();

    @Value("${magic-link.ttl-ms:86400000}")
    private long ttlMs;

    @Value("${magic-link.frontend-base-url:}")
    private String frontendBaseUrl;

    public MagicLinkService(MagicLinkTokenRepository magicLinkTokenRepository,
                            PersonaRepository personaRepository,
                            UsuarioRepository usuarioRepository,
                            PasswordEncoder passwordEncoder,
                            JwtUtil jwtUtil,
                            AuditService auditService) {
        this.magicLinkTokenRepository = magicLinkTokenRepository;
        this.personaRepository = personaRepository;
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.auditService = auditService;
    }

    public MagicLinkIssueResponse issueMagicLink(MagicLinkIssueRequest request, String createdBy, String ipAddress) {
        String campaign = normalizeCampaign(request.getCampaign());

        String rawToken = generateToken();
        String tokenHash = sha256Hex(rawToken);
        Instant expiresAt = Instant.now().plusMillis(ttlMs);

        MagicLinkToken token = new MagicLinkToken();
        token.setTokenHash(tokenHash);
        token.setCampaign(campaign);
        token.setExpiresAt(expiresAt);
        token.setCreatedBy(createdBy);
        token.setRequestedIp(ipAddress);

        magicLinkTokenRepository.save(token);

        String link = buildLink(rawToken);
        return new MagicLinkIssueResponse(rawToken, link, campaign, expiresAt);
    }

    @Transactional
    public AuthResponse verifyMagicLink(String rawToken, String ipAddress) {
        if (rawToken == null || rawToken.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token invalido o expirado");
        }

        String tokenHash = sha256Hex(rawToken.trim());
        MagicLinkToken token = magicLinkTokenRepository
                .findByTokenHashAndUsedAtIsNullAndExpiresAtAfter(tokenHash, Instant.now())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token invalido o expirado"));

        Persona persona = createGuestPersona();

        token.setUsedAt(Instant.now());
        token.setUsedBy(persona.getUsername());
        token.setUsedIp(ipAddress);
        magicLinkTokenRepository.save(token);

        auditService.logSuccess(persona.getUsername(), "MAGIC_LINK_LOGIN",
                "Magic link campaña: " + token.getCampaign(), ipAddress);

        User userDetails = new User(
                persona.getUsername(),
                persona.getPassword(),
                List.of(new SimpleGrantedAuthority(persona.getRole().name()))
        );

        String jwt = jwtUtil.generateToken(userDetails);
        return new AuthResponse(jwt, persona.getUsername(), persona.getRole().name(), persona.isEasyReadingMode());
    }

    private Persona createGuestPersona() {
        for (int i = 0; i < 5; i++) {
            String seed = UUID.randomUUID().toString().replace("-", "");
            String username = "invitado-" + seed;
            String email = "invitado-" + seed + "@fidlearn.test";

            if (usuarioRepository.existsByUsername(username) || personaRepository.existsByEmail(email)) {
                continue;
            }

            Persona persona = new Persona();
            persona.setUsername(username);
            persona.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
            persona.setNombre("Invitado");
            persona.setApellido("Telegram");
            persona.setEmail(email);
            persona.setEnabled(true);
            persona.setRole(Usuarios.Role.ROLE_ESTUDIANTE);

            return personaRepository.save(persona);
        }

        throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "No se pudo crear el usuario invitado");
    }

    private String normalizeCampaign(String campaign) {
        if (campaign == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Campaign invalida");
        }
        String value = campaign.trim().toLowerCase();
        if (!CAMPAIGN_PATTERN.matcher(value).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Campaign invalida");
        }
        return value;
    }

    private String generateToken() {
        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String sha256Hex(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashed = digest.digest(value.getBytes(StandardCharsets.UTF_8));
            return java.util.HexFormat.of().formatHex(hashed);
        } catch (Exception ex) {
            throw new IllegalStateException("No se pudo generar hash del token", ex);
        }
    }

    private String buildLink(String token) {
        if (frontendBaseUrl == null || frontendBaseUrl.isBlank()) {
            return null;
        }
        String separator = frontendBaseUrl.contains("?") ? "&" : "?";
        return frontendBaseUrl + separator + "token=" + token;
    }
}
