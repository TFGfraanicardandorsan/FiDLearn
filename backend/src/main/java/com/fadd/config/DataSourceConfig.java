package com.fadd.config;

import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Bean;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.datasource.embedded.EmbeddedDatabase;
import org.springframework.jdbc.datasource.embedded.EmbeddedDatabaseBuilder;
import org.springframework.jdbc.datasource.embedded.EmbeddedDatabaseType;

import javax.sql.DataSource;
import java.sql.Connection;

@Configuration
public class DataSourceConfig {

    @Bean
    public DataSource dataSource(Environment env) {
        // Try to create Postgres (Hikari) DataSource first using properties from env
        String url = env.getProperty("spring.datasource.url");
        String user = env.getProperty("spring.datasource.username");
        String pass = env.getProperty("spring.datasource.password");
        String driver = env.getProperty("spring.datasource.driver-class-name");
        if (url != null && url.contains("postgres")) {
            try {
                HikariConfig cfg = new HikariConfig();
                cfg.setJdbcUrl(url);
                if (user != null) cfg.setUsername(user);
                if (pass != null) cfg.setPassword(pass);
                if (driver != null) cfg.setDriverClassName(driver);
                HikariDataSource ds = new HikariDataSource(cfg);
                try (Connection c = ds.getConnection()) {
                    // success
                }
                return ds;
            } catch (Exception ex) {
                // fall through to H2
            }
        }
        // Fallback to embedded H2
        EmbeddedDatabase db = new EmbeddedDatabaseBuilder()
                .setType(EmbeddedDatabaseType.H2)
                .build();
        // Ensure Hibernate uses H2 dialect
        System.setProperty("spring.jpa.properties.hibernate.dialect", "org.hibernate.dialect.H2Dialect");
        return db;
    }
    }
