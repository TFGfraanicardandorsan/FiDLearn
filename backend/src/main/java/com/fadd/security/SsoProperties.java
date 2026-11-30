package com.fadd.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

/**
 * Proveedores de inicio de sesión institucional. Cada proveedor se activa
 * solo si tiene credenciales configuradas; si no, el login no lo muestra.
 */
@Component
public class SsoProperties {

    /** Valores de tenant de Microsoft que admiten cuentas de cualquier organización. */
    private static final Set<String> MICROSOFT_MULTI_TENANT = Set.of("common", "organizations", "consumers");

    @Value("${sso.google.client-id:}")
    private String googleClientId;
    @Value("${sso.google.client-secret:}")
    private String googleClientSecret;

    @Value("${sso.microsoft.client-id:}")
    private String microsoftClientId;
    @Value("${sso.microsoft.client-secret:}")
    private String microsoftClientSecret;
    /** Id del directorio de Entra ID del centro. */
    @Value("${sso.microsoft.tenant:}")
    private String microsoftTenant;

    /** URL pública por la que el navegador llega al backend (para la redirect URI del proveedor). */
    @Value("${sso.backend-public-url:http://localhost:5173}")
    private String backendPublicUrl;

    /** URL del frontend a la que se vuelve tras el login. */
    @Value("${sso.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    public boolean googleEnabled() {
        return notBlank(googleClientId) && notBlank(googleClientSecret);
    }

    /**
     * Solo con un directorio concreto: en modo "common" cualquiera podría crear
     * una cuenta de Microsoft con el email de otra persona y suplantarla.
     */
    public boolean microsoftEnabled() {
        return notBlank(microsoftClientId) && notBlank(microsoftClientSecret)
                && notBlank(microsoftTenant) && !MICROSOFT_MULTI_TENANT.contains(microsoftTenant.trim().toLowerCase());
    }

    public List<String> enabledProviders() {
        List<String> providers = new ArrayList<>();
        if (googleEnabled()) providers.add("google");
        if (microsoftEnabled()) providers.add("microsoft");
        return providers;
    }

    public boolean anyEnabled() {
        return googleEnabled() || microsoftEnabled();
    }

    public String getGoogleClientId() { return googleClientId; }
    public String getGoogleClientSecret() { return googleClientSecret; }
    public String getMicrosoftClientId() { return microsoftClientId; }
    public String getMicrosoftClientSecret() { return microsoftClientSecret; }
    public String getMicrosoftTenant() { return microsoftTenant == null ? null : microsoftTenant.trim(); }
    public String getBackendPublicUrl() { return stripSlash(backendPublicUrl); }
    public String getFrontendUrl() { return stripSlash(frontendUrl); }

    private static boolean notBlank(String s) {
        return s != null && !s.isBlank();
    }

    private static String stripSlash(String url) {
        return url != null && url.endsWith("/") ? url.substring(0, url.length() - 1) : url;
    }
}
