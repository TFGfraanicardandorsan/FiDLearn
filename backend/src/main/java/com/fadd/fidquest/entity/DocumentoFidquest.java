package com.fadd.fidquest.entity;

import org.hibernate.annotations.TenantId;

import com.fadd.fidquest.enums.EstadoProcesamientoDocumentoFidquest;
import com.fadd.fidquest.enums.EstadoIndexacionFidquest;
import com.fadd.models.Asignatura;
import com.fadd.models.Persona;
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
import jakarta.persistence.PrePersist;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "fidquest_documentos", uniqueConstraints = {
    @UniqueConstraint(name = "uk_fidquest_documento_hash", columnNames = "hash_sha256")
})
public class DocumentoFidquest {

    /** Institución propietaria (multi-tenant). Hibernate la asigna al guardar y filtra por ella al consultar. */
    @TenantId
    @Column(name = "tenant_id", nullable = false, updatable = false, length = 64)
    private String tenantId;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "subido_por_id", nullable = false)
    private Persona subidoPor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "asignatura_id")
    private Asignatura asignatura;

    @Column(name = "nombre_original", nullable = false)
    private String nombreOriginal;

    @Column(name = "nombre_almacenado", nullable = false)
    private String nombreAlmacenado;

    @Column(name = "ruta_almacenamiento", nullable = false, length = 500)
    private String rutaAlmacenamiento;

    @Column(name = "mime_type", length = 120)
    private String mimeType;

    @Column(name = "tamano_bytes")
    private Long tamanoBytes;

    @Column(name = "hash_sha256", nullable = false, length = 64)
    private String hashSha256;

    @Column(name = "numero_paginas")
    private Integer numeroPaginas;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado_procesamiento", nullable = false, length = 40)
    private EstadoProcesamientoDocumentoFidquest estadoProcesamiento;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado_indexacion", nullable = false, length = 40)
    private EstadoIndexacionFidquest estadoIndexacion;

    @Column(name = "fecha_subida", nullable = false)
    private LocalDateTime fechaSubida;

    @Column(name = "fecha_procesado")
    private LocalDateTime fechaProcesado;

    @JsonIgnore
    @OneToMany(mappedBy = "documento", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("indiceChunk ASC")
    private List<ChunkFidquest> chunks = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "documento", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("fechaGeneracion DESC")
    private List<CuestionarioFidquest> cuestionarios = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "documento", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("fechaInicio DESC")
    private List<PartidaFidquest> partidas = new ArrayList<>();

    @PrePersist
    public void prePersist() {
        if (estadoProcesamiento == null) {
            estadoProcesamiento = EstadoProcesamientoDocumentoFidquest.SUBIDO;
        }
        if (estadoIndexacion == null) {
            estadoIndexacion = EstadoIndexacionFidquest.PENDIENTE;
        }
        if (fechaSubida == null) {
            fechaSubida = LocalDateTime.now();
        }
    }
}