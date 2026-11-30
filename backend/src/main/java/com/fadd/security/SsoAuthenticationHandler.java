package com.fadd.security;

import com.fadd.models.Persona;
import com.fadd.repository.PersonaRepository;
import com.fadd.service.AuditService;
import com.fadd.tenant.TenantContext;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Optional;

/**
 * Cierra el flujo SSO: localiza en la institución activa la cuenta con el email
 * verificado por el proveedor y devuelve al frontend nuestro propio JWT.
 * No crea cuentas: el alta la controla cada centro.
 */
@Component
public class SsoAuthenticationHandler implements AuthenticationSuccessHandler, AuthenticationFailureHandler {

    private final PersonaRepository personaRepository;
    private final CustomUserDetailsService userDetailsService;
    private final JwtUtil jwtUtil;
    private final SsoProperties props;
    private final AuditService auditService;

    public SsoAuthenticationHandler(PersonaRepository personaRepository, CustomUserDetailsService userDetailsService,
                                    JwtUtil jwtUtil, SsoProperties props, AuditService auditService) {
        this.personaRepository = personaRepository;
        this.userDetailsService = userDetailsService;
        this.jwtUtil = jwtUtil;
        this.props = props;
        this.auditService = auditService;
    }

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        SecurityContextHolder.clearContext(); // la sesión de la app es el JWT, no la del proveedor
        String provider = authentication instanceof OAuth2AuthenticationToken t ? t.getAuthorizedClientRegistrationId() : "sso";
        Optional<String> email = verifiedEmail(provider, (OAuth2User) authentication.getPrincipal());

        if (email.isEmpty()) {
            redirectError(response, "email_no_verificado");
            return;
        }
        Optional<Persona> persona = personaRepository.findByEmailIgnoreCase(email.get());
        if (persona.isEmpty() || !persona.get().isEnabled()) {
            auditService.logFailure(email.get(), "LOGIN_SSO", "Sin cuenta activa en la institución " + TenantContext.get(), null);
            redirectError(response, "sin_cuenta");
            return;
        }

        Persona p = persona.get();
        UserDetails userDetails = userDetailsService.loadUserByUsername(p.getUsername());
        String token = jwtUtil.generateToken(userDetails);
        auditService.logSuccess(p.getUsername(), "LOGIN_SSO", "Login con " + provider, null);

        // Fragmento (#): el token no viaja al servidor ni queda en logs de acceso
        String fragment = "token=" + enc(token)
                + "&username=" + enc(p.getUsername())
                + "&role=" + enc(p.getRole().name())
                + "&easyReadingMode=" + p.isEasyReadingMode();
        response.sendRedirect(props.getFrontendUrl() + "/login/sso#" + fragment);
    }

    @Override
    public void onAuthenticationFailure(HttpServletRequest request, HttpServletResponse response,
                                        AuthenticationException exception) throws IOException {
        redirectError(response, "proveedor");
    }

    /**
     * Google indica explícitamente si verificó el email. En Microsoft solo
     * aceptamos un directorio concreto (ver {@link SsoProperties#microsoftEnabled()}),
     * cuyo administrador controla los emails de sus cuentas.
     */
    static Optional<String> verifiedEmail(String provider, OAuth2User user) {
        Object email = user.getAttribute("email");
        if ("microsoft".equals(provider) && email == null) email = user.getAttribute("preferred_username");
        if (!(email instanceof String e) || !e.contains("@")) return Optional.empty();
        if ("google".equals(provider) && !Boolean.TRUE.equals(user.getAttribute("email_verified"))) return Optional.empty();
        return Optional.of(e.trim().toLowerCase(Locale.ROOT));
    }

    private void redirectError(HttpServletResponse response, String code) throws IOException {
        response.sendRedirect(props.getFrontendUrl() + "/login?sso_error=" + enc(code));
    }

    private static String enc(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }
}
