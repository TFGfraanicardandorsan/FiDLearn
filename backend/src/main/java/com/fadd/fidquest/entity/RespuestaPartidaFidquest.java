package com.fadd.fidquest.entity;

import org.hibernate.annotations.TenantId;

import com.fadd.fidquest.enums.TipoComodinFidquest;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "fidquest_respuestas_partida")
public class RespuestaPartidaFidquest {

    /** Institución propietaria (multi-tenant). Hibernate la asigna al guardar y filtra por ella al consultar. */
    @TenantId
    @Column(name = "tenant_id", nullable = false, updatable = false, length = 64)
    private String tenantId;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "partida_id", nullable = false)
    private PartidaFidquest partida;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "pregunta_id", nullable = false)
    private PreguntaFidquest pregunta;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "opcion_seleccionada_id")
    private OpcionPreguntaFidquest opcionSeleccionada;

    @Column(name = "correcta", nullable = false)
    private Boolean correcta = false;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_comodin_usado", length = 30)
    private TipoComodinFidquest tipoComodinUsado;

    @Column(name = "puntos_otorgados", nullable = false)
    private Integer puntosOtorgados = 0;

    @Column(name = "tiempo_respuesta_ms")
    private Long tiempoRespuestaMs;

    @Column(name = "plantado", nullable = false)
    private Boolean plantado = false;

    @Column(name = "fecha_respuesta", nullable = false)
    private LocalDateTime fechaRespuesta;

    @PrePersist
    public void prePersist() {
        if (fechaRespuesta == null) {
            fechaRespuesta = LocalDateTime.now();
        }
    }
}