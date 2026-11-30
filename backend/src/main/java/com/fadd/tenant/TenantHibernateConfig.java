package com.fadd.tenant;

import org.hibernate.cfg.AvailableSettings;
import org.hibernate.context.spi.CurrentTenantIdentifierResolver;
import org.springframework.boot.hibernate.autoconfigure.HibernatePropertiesCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Conecta {@link TenantContext} con Hibernate: los campos {@code @TenantId}
 * se rellenan al guardar y todas las consultas se filtran por la institución activa.
 */
@Configuration
public class TenantHibernateConfig {

    @Bean
    public CurrentTenantIdentifierResolver<String> tenantIdentifierResolver() {
        return new CurrentTenantIdentifierResolver<>() {
            @Override
            public String resolveCurrentTenantIdentifier() {
                return TenantContext.get();
            }

            @Override
            public boolean validateExistingCurrentSessions() {
                return true;
            }
        };
    }

    @Bean
    public HibernatePropertiesCustomizer tenantHibernatePropertiesCustomizer(
            CurrentTenantIdentifierResolver<String> resolver) {
        return properties -> properties.put(AvailableSettings.MULTI_TENANT_IDENTIFIER_RESOLVER, resolver);
    }
}
