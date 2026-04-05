package com.fadd.service;

import com.fadd.config.JitsiProperties;
import com.fadd.dto.SalaTokenRequest;
import com.fadd.dto.SalaTokenResponse;
import com.fadd.models.AsignacionSalas;
import com.fadd.models.Salas;
import com.fadd.models.SalasToken;
import com.fadd.models.AsignacionSalas.EstadoAsignacion;
import com.fadd.models.Persona;
import com.fadd.repository.AsignacionSalasRepository;
import com.fadd.repository.PersonaRepository;
import com.fadd.repository.SalasRepository;
import com.fadd.repository.SalasTokenRepository;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.Key;
import java.time.Instant;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class SalasTokenService {

    private static final Logger LOG = LoggerFactory.getLogger(SalasTokenService.class);

    private final SalasRepository salasRepository;
    private final PersonaRepository personaRepository;
    private final AsignacionSalasRepository asignacionRepository;
    private final SalasTokenRepository salasTokenRepository;
    private final JitsiProperties jitsiProperties;
    private final Key signingKey;

    public SalasTokenService(SalasRepository salasRepository,
            PersonaRepository personaRepository,
            AsignacionSalasRepository asignacionRepository,
            SalasTokenRepository salasTokenRepository,
            JitsiProperties jitsiProperties) {
        this.salasRepository = salasRepository;
        this.personaRepository = personaRepository;
        this.asignacionRepository = asignacionRepository;
        this.salasTokenRepository = salasTokenRepository;
        this.jitsiProperties = jitsiProperties;
        this.signingKey = Keys.hmacShaKeyFor(jitsiProperties.getSecretBytes());
    }

    @Transactional
    public SalaTokenResponse generarToken(SalaTokenRequest request) {
        Salas sala = salasRepository.findById(request.getSalaId())
                .orElseThrow(() -> new RuntimeException("Sala no encontrada"));
        Persona persona = personaRepository.findById(request.getPersonaId())
                .orElseThrow(() -> new RuntimeException("Persona no encontrada"));
        AsignacionSalas asignacion = asignacionRepository.findBySalaIdAndPersonaId(sala.getId(), persona.getId())
                .orElseThrow(() -> new RuntimeException("La persona no está asignada a esta sala"));

        if (asignacion.getEstado() == EstadoAsignacion.UNIDO) {
            throw new IllegalArgumentException("Ya estás dentro de esta reunión. Debes salir antes de generar otro token");
        }

        Instant ahora = Instant.now();
        Instant expiracion = ahora.plusMillis(jitsiProperties.getTokenTtlMs());

        Optional<SalasToken> ultimo = salasTokenRepository
                .findTopBySalaIdAndPersonaIdOrderByGeneradoEnDesc(sala.getId(), persona.getId());
        if (ultimo.isPresent() && ultimo.get().getExpiraEn() != null && ultimo.get().getExpiraEn().isAfter(ahora)) {
            return respuestaDesdeToken(ultimo.get(), asignacion);
        }

        String jwt = generarJwt(sala, persona, asignacion, ahora, expiracion);
        SalasToken entity = new SalasToken();
        entity.setSala(sala);
        entity.setPersona(persona);
        entity.setToken(jwt);
        entity.setExpiraEn(expiracion);
        entity.setIpSolicitada(request.getIpSolicitada());
        entity.setGeneradoPor(persona.getUsername());
        entity.setGeneradoEn(ahora);
        salasTokenRepository.save(entity);

        return respuestaDesdeToken(entity, asignacion);
    }

    @Transactional
    public void marcarIngreso(Long salaId, Long personaId) {
        AsignacionSalas asignacion = asignacionRepository.findBySalaIdAndPersonaId(salaId, personaId)
                .orElseThrow(() -> new RuntimeException("La persona no está asignada a esta sala"));

        asignacion.setEstado(EstadoAsignacion.UNIDO);
        asignacionRepository.save(asignacion);
    }

    @Transactional
    public void marcarSalida(Long salaId, Long personaId) {
        AsignacionSalas asignacion = asignacionRepository.findBySalaIdAndPersonaId(salaId, personaId)
                .orElseThrow(() -> new RuntimeException("La persona no está asignada a esta sala"));

        asignacion.setEstado(EstadoAsignacion.ABANDONADO);
        asignacionRepository.save(asignacion);
    }

    private SalaTokenResponse respuestaDesdeToken(SalasToken token, AsignacionSalas asignacion) {
        SalaTokenResponse dto = new SalaTokenResponse();
        dto.setToken(token.getToken());
        dto.setExpiraEn(token.getExpiraEn());
        dto.setRoomId(token.getSala().getSalaId());
        dto.setJitsiRoom(token.getSala().getJitsiRoom());
        dto.setSalaId(token.getSala().getId());
        dto.setModerador(asignacion.isModerador());
        return dto;
    }

   private String generarJwt(Salas sala, Persona persona, AsignacionSalas asignacion,
        Instant ahora, Instant expiracion) {

    Map<String, Object> user = new HashMap<>();
    user.put("name", persona.getNombreCompleto());
    user.put("id", persona.getId());
    user.put("affiliation", asignacion.isModerador() ? "owner" : "member");

    Optional.ofNullable(persona.getEmail()).ifPresent(email -> user.put("email", email));
    Optional.ofNullable(persona.getAvatar()).ifPresent(avatar -> user.put("avatar", avatar));

    Map<String, Object> context = new HashMap<>();
    context.put("user", user);
    context.put("app", Map.of("name", jitsiProperties.getAppName()));
    context.put("roomType", sala.getEsSalaProfesor() ? "CLASSROOM" : "STUDY");

    return Jwts.builder()
            .claim("iss", jitsiProperties.getAppId())
            .claim("sub", jitsiProperties.getDomain())
            .claim("jti", UUID.randomUUID().toString())
            .claim("iat", Date.from(ahora))
            .claim("nbf", Date.from(ahora))
            .claim("exp", Date.from(expiracion))
            .claim("aud", "jitsi")
            .claim("room", sala.getJitsiRoom())
            .claim("context", context)
            .setHeaderParam("typ", "JWT")
            .signWith(signingKey)
            .compact();
}
}