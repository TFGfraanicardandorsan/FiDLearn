package com.fadd.fidquest.service;

import com.fadd.fidquest.dto.FidquestDocumentoStatusView;
import com.fadd.fidquest.entity.CuestionarioFidquest;
import com.fadd.fidquest.entity.DocumentoFidquest;
import com.fadd.fidquest.repository.ChunkFidquestRepository;
import com.fadd.fidquest.repository.CuestionarioFidquestRepository;
import com.fadd.fidquest.repository.DocumentoFidquestRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FidquestDocumentoQueryService {

    private final DocumentoFidquestRepository documentoRepository;
    private final ChunkFidquestRepository chunkRepository;
    private final CuestionarioFidquestRepository cuestionarioRepository;

    public FidquestDocumentoQueryService(DocumentoFidquestRepository documentoRepository,
                                         ChunkFidquestRepository chunkRepository,
                                         CuestionarioFidquestRepository cuestionarioRepository) {
        this.documentoRepository = documentoRepository;
        this.chunkRepository = chunkRepository;
        this.cuestionarioRepository = cuestionarioRepository;
    }

    @Transactional(readOnly = true)
    public FidquestDocumentoStatusView getStatus(Long documentoId) {
        DocumentoFidquest documento = documentoRepository.findById(documentoId != null ? documentoId : 0L)
                .orElseThrow(() -> new IllegalArgumentException("Documento FiDQuest no encontrado: " + documentoId));

        List<CuestionarioFidquest> cuestionarios = cuestionarioRepository
                .findByDocumentoIdOrderByFechaGeneracionDesc(documentoId);
        CuestionarioFidquest activo = cuestionarios.stream()
                .filter(cuestionario -> Boolean.TRUE.equals(cuestionario.getActivo()))
                .findFirst()
                .orElse(null);

        return new FidquestDocumentoStatusView(
                documento.getId(),
                documento.getNombreOriginal(),
                documento.getEstadoProcesamiento(),
                documento.getEstadoIndexacion(),
                chunkRepository.findByDocumentoIdOrderByIndiceChunkAsc(documentoId).size(),
                (int) cuestionarios.stream().filter(cuestionario -> Boolean.TRUE.equals(cuestionario.getActivo())).count(),
                activo != null ? activo.getId() : null,
                activo != null ? activo.getTitulo() : null,
                documento.getFechaSubida(),
                documento.getFechaProcesado()
        );
    }
}