package com.fadd.models;

import org.hibernate.annotations.TenantId;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "sala_tokens")
public class SalasToken {

    /** Institución propietaria (multi-tenant). Hibernate la asigna al guardar y filtra por ella al consultar. */
    @TenantId
    @Column(name = "tenant_id", nullable = false, updatable = false, length = 64)
    private String tenantId;
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sala_id", nullable = false)
    private Salas sala;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "persona_id", nullable = false)
    private Persona persona;

    @Column(name = "token", length = 2048, nullable = false)
    private String token;

    @Column(name = "expira_en")
    private Instant expiraEn;

    @Column(name = "ip_solicitada")
    private String ipSolicitada;

    @Column(name = "generado_por")
    private String generadoPor;

    @Column(name = "generado_en")
    private Instant generadoEn = Instant.now();
}