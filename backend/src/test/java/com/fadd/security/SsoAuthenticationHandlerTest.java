package com.fadd.security;

import org.junit.jupiter.api.Test;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

class SsoAuthenticationHandlerTest {

    private static OAuth2User user(Map<String, Object> attrs) {
        Map<String, Object> a = new HashMap<>(attrs);
        a.putIfAbsent("sub", "123");
        return new DefaultOAuth2User(List.of(new SimpleGrantedAuthority("OIDC_USER")), a, "sub");
    }

    @Test
    void googleExigeEmailVerificado() {
        assertEquals(Optional.of("ana@uni.es"),
                SsoAuthenticationHandler.verifiedEmail("google", user(Map.of("email", "Ana@Uni.es", "email_verified", true))));
        assertTrue(SsoAuthenticationHandler.verifiedEmail("google", user(Map.of("email", "ana@uni.es", "email_verified", false))).isEmpty());
        assertTrue(SsoAuthenticationHandler.verifiedEmail("google", user(Map.of("email", "ana@uni.es"))).isEmpty());
    }

    @Test
    void microsoftUsaPreferredUsernameSiNoHayEmail() {
        assertEquals(Optional.of("ana@centro.edu"),
                SsoAuthenticationHandler.verifiedEmail("microsoft", user(Map.of("preferred_username", "ana@centro.edu"))));
        assertTrue(SsoAuthenticationHandler.verifiedEmail("microsoft", user(Map.of("preferred_username", "sin-arroba"))).isEmpty());
    }

    @Test
    void microsoftSoloSeActivaConUnDirectorioConcreto() {
        SsoProperties props = new SsoProperties();
        ReflectionTestUtils.setField(props, "microsoftClientId", "id");
        ReflectionTestUtils.setField(props, "microsoftClientSecret", "secret");
        for (String multi : List.of("common", "organizations", "consumers", "")) {
            ReflectionTestUtils.setField(props, "microsoftTenant", multi);
            assertFalse(props.microsoftEnabled(), "no debe activarse con tenant '" + multi + "'");
        }
        ReflectionTestUtils.setField(props, "microsoftTenant", "6f1c2a3b-0000-4000-8000-123456789abc");
        assertTrue(props.microsoftEnabled());
        assertEquals(List.of("microsoft"), props.enabledProviders());
    }
}
