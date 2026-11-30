package com.fadd.fidquest.entity;

import org.hibernate.annotations.TenantId;

import com.fadd.fidquest.enums.DificultadFidquest;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.CascadeType;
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
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "fidquest_preguntas", uniqueConstraints = {
    @UniqueConstraint(name = "uk_fidquest_pregunta_partida_orden", columnNames = {"partida_id", "orden"})
})
public class PreguntaFidquest {

    /** Institución propietaria (multi-tenant). Hibernate la asigna al guardar y filtra por ella al consultar. */
    @TenantId
    @Column(name = "tenant_id", nullable = false, updatable = false, length = 64)
    private String tenantId;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "cuestionario_id", nullable = false)
    private CuestionarioFidquest cuestionario;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "partida_id", nullable = false)
    private PartidaFidquest partida;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "chunk_origen_id")
    private ChunkFidquest chunkOrigen;

    @Column(name = "texto", nullable = false, columnDefinition = "TEXT")
    private String texto;

    @Column(name = "explicacion", columnDefinition = "TEXT")
    private String explicacion;

    @Enumerated(EnumType.STRING)
    @Column(name = "dificultad", nullable = false, length = 20)
    private DificultadFidquest dificultad;

    @Column(name = "orden", nullable = false)
    private Integer orden;

    @Column(name = "indice_correcto", nullable = false)
    private Integer indiceCorrecto;

    @Column(name = "activa", nullable = false)
    private Boolean activa = true;

    @JsonIgnore
    @OneToMany(mappedBy = "pregunta", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("indice ASC")
    private List<OpcionPreguntaFidquest> opciones = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "pregunta", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("fechaRespuesta ASC")
    private List<RespuestaPartidaFidquest> respuestas = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "pregunta", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("fechaUso ASC")
    private List<UsoComodinFidquest> usosComodin = new ArrayList<>();
}