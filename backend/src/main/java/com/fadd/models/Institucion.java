package com.fadd.models;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Institución cliente (universidad, colegio…). Es la única entidad global:
 * no lleva {@code @TenantId} porque define los propios tenants.
 */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "instituciones")
public class Institucion {

    /** Identificador estable usado como tenant_id (p. ej. "uni-sevilla"). */
    @Id
    @Column(length = 64)
    private String codigo;

    @Column(nullable = false)
    private String nombre;

    @Column(name = "nombre_corto", length = 64)
    private String nombreCorto;

    /** Color corporativo en hexadecimal (#0B2545). */
    @Column(name = "color_primario", length = 16)
    private String colorPrimario;

    @Column(name = "logo_url", length = 2048)
    private String logoUrl;

    /** Dominio propio (campus.centro.es) para resolver la institución por host. */
    @Column(unique = true)
    private String dominio;

    @Column(nullable = false)
    private boolean activa = true;

    @Column(name = "creada_en", nullable = false)
    private LocalDateTime creadaEn = LocalDateTime.now();
}
