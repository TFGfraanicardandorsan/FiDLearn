package com.fadd.security;

import org.springframework.security.config.oauth2.client.CommonOAuth2Provider;
import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.core.AuthorizationGrantType;
import org.springframework.security.oauth2.core.ClientAuthenticationMethod;
import org.springframework.security.oauth2.core.oidc.IdTokenClaimNames;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

/**
 * Registros OIDC construidos a partir de {@link SsoProperties}. Puede estar
 * vacío (sin SSO configurado), a diferencia del repositorio en memoria de Spring.
 */
@Component
public class SsoClientRegistrations implements ClientRegistrationRepository {

    private final Map<String, ClientRegistration> registrations = new HashMap<>();

    public SsoClientRegistrations(SsoProperties props) {
        String redirectUri = props.getBackendPublicUrl() + "/login/oauth2/code/{registrationId}";

        if (props.googleEnabled()) {
            registrations.put("google", CommonOAuth2Provider.GOOGLE.getBuilder("google")
                    .clientId(props.getGoogleClientId())
                    .clientSecret(props.getGoogleClientSecret())
                    .redirectUri(redirectUri)
                    .build());
        }

        if (props.microsoftEnabled()) {
            String base = "https://login.microsoftonline.com/" + props.getMicrosoftTenant();
            registrations.put("microsoft", ClientRegistration.withRegistrationId("microsoft")
                    .clientName("Microsoft")
                    .clientId(props.getMicrosoftClientId())
                    .clientSecret(props.getMicrosoftClientSecret())
                    .clientAuthenticationMethod(ClientAuthenticationMethod.CLIENT_SECRET_POST)
                    .authorizationGrantType(AuthorizationGrantType.AUTHORIZATION_CODE)
                    .redirectUri(redirectUri)
                    .scope("openid", "profile", "email")
                    .authorizationUri(base + "/oauth2/v2.0/authorize")
                    .tokenUri(base + "/oauth2/v2.0/token")
                    .jwkSetUri(base + "/discovery/v2.0/keys")
                    .issuerUri(base + "/v2.0")
                    .userInfoUri("https://graph.microsoft.com/oidc/userinfo")
                    .userNameAttributeName(IdTokenClaimNames.SUB)
                    .build());
        }
    }

    @Override
    public ClientRegistration findByRegistrationId(String registrationId) {
        return registrations.get(registrationId);
    }
}
