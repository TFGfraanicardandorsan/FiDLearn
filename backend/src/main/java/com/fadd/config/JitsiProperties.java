package com.fadd.config;

import jakarta.annotation.PostConstruct;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.util.Assert;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

@Configuration
@ConfigurationProperties(prefix = "jitsi")
public class JitsiProperties {

    private String secret;
    private String domain;
    private String appId;
    private String appName;
    private Long tokenTtlMs;

    public String getSecret() {
        return secret;
    }

    public void setSecret(String secret) {
        this.secret = secret;
    }

    public String getDomain() {
        return domain;
    }

    public void setDomain(String domain) {
        this.domain = domain;
    }

    public String getAppId() {
        return appId;
    }

    public void setAppId(String appId) {
        this.appId = appId;
    }

    public String getAppName() {
        return appName;
    }

    public void setAppName(String appName) {
        this.appName = appName;
    }

    public Long getTokenTtlMs() {
        return tokenTtlMs;
    }

    public void setTokenTtlMs(Long tokenTtlMs) {
        this.tokenTtlMs = tokenTtlMs;
    }

    @PostConstruct
    private void validate() {
        Assert.hasText(secret, "jitsi.secret es obligatorio");
        Assert.hasText(domain, "jitsi.domain es obligatorio");
        Assert.hasText(appId, "jitsi.app-id es obligatorio");
        Assert.hasText(appName, "jitsi.app-name es obligatorio");
        Assert.notNull(tokenTtlMs, "jitsi.token-ttl-ms es obligatorio");
    }

    public byte[] getSecretBytes() {
        try {
            return Base64.getDecoder().decode(secret);
        } catch (IllegalArgumentException ex) {
            return secret.getBytes(StandardCharsets.UTF_8);
        }
    }
}
