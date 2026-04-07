package com.fadd.fidquest.entity;

import com.fadd.fidquest.enums.DificultadFidquest;
import com.fadd.fidquest.enums.EstadoIndexacionFidquest;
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
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "fidquest_chunks", uniqueConstraints = {
    @UniqueConstraint(name = "uk_fidquest_chunk_documento_indice", columnNames = {"documento_id", "indice_chunk"})
})
public class ChunkFidquest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "documento_id", nullable = false)
    private DocumentoFidquest documento;

    @Column(name = "indice_chunk", nullable = false)
    private Integer indiceChunk;

    @Column(name = "pagina_inicio")
    private Integer paginaInicio;

    @Column(name = "pagina_fin")
    private Integer paginaFin;

    @Column(name = "texto", nullable = false, columnDefinition = "TEXT")
    private String texto;

    @Column(name = "tokens_estimados")
    private Integer tokensEstimados;

    @Enumerated(EnumType.STRING)
    @Column(name = "dificultad_estimada", length = 20)
    private DificultadFidquest dificultadEstimada;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado_indexacion", nullable = false, length = 20)
    private EstadoIndexacionFidquest estadoIndexacion;

    @Column(name = "fecha_creacion", nullable = false)
    private LocalDateTime fechaCreacion;

    @PrePersist
    public void prePersist() {
        if (estadoIndexacion == null) {
            estadoIndexacion = EstadoIndexacionFidquest.PENDIENTE;
        }
        if (fechaCreacion == null) {
            fechaCreacion = LocalDateTime.now();
        }
    }
}