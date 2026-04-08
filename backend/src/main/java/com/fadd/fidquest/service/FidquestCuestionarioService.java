package com.fadd.fidquest.service;

import com.fadd.fidquest.ai.config.FidquestAiProperties;
import com.fadd.fidquest.dto.CrearCuestionarioFidquestRequest;
import com.fadd.fidquest.dto.CuestionarioFidquestView;
import com.fadd.fidquest.entity.CuestionarioFidquest;
import com.fadd.fidquest.entity.DocumentoFidquest;
import com.fadd.fidquest.repository.CuestionarioFidquestRepository;
import com.fadd.fidquest.repository.DocumentoFidquestRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
public class FidquestCuestionarioService {

    private static final int DEFAULT_TOTAL_PREGUNTAS = 12;

    private final DocumentoFidquestRepository documentoRepository;
    private final CuestionarioFidquestRepository cuestionarioRepository;
    private final FidquestAiProperties aiProperties;

    public FidquestCuestionarioService(DocumentoFidquestRepository documentoRepository,
                                       CuestionarioFidquestRepository cuestionarioRepository,
                                       FidquestAiProperties aiProperties) {
        this.documentoRepository = documentoRepository;
        this.cuestionarioRepository = cuestionarioRepository;
        this.aiProperties = aiProperties;
    }

    @Transactional
    public CuestionarioFidquestView crearCuestionario(CrearCuestionarioFidquestRequest request) {
        if (request == null || request.documentoId() == null) {
            throw new IllegalArgumentException("El documento es obligatorio para crear un cuestionario");
        }

        DocumentoFidquest documento = documentoRepository.findById(request.documentoId())
                .orElseThrow(() -> new IllegalArgumentException("Documento FiDQuest no encontrado: " + request.documentoId()));

        List<CuestionarioFidquest> existentes = cuestionarioRepository
                .findByDocumentoIdAndActivoTrueOrderByFechaGeneracionDesc(documento.getId());
        if (!existentes.isEmpty()) {
            return toView(existentes.get(0));
        }

        CuestionarioFidquest cuestionario = new CuestionarioFidquest();
        cuestionario.setDocumento(documento);
        cuestionario.setTitulo(normalizarTitulo(request.titulo(), documento));
        cuestionario.setDificultadObjetivo(request.dificultadObjetivo() != null ? request.dificultadObjetivo() : com.fadd.fidquest.enums.DificultadFidquest.MEDIA);
        cuestionario.setTotalPreguntasObjetivo(request.totalPreguntasObjetivo() != null && request.totalPreguntasObjetivo() > 0
                ? request.totalPreguntasObjetivo()
                : DEFAULT_TOTAL_PREGUNTAS);
        cuestionario.setTotalPreguntasGeneradas(0);
        cuestionario.setActivo(true);
        cuestionario.setPromptVersion(aiProperties.getPromptVersion());

        return toView(cuestionarioRepository.save(cuestionario));
    }

    @Transactional(readOnly = true)
    public List<CuestionarioFidquestView> getByDocumentoId(Long documentoId) {
        return cuestionarioRepository.findByDocumentoIdOrderByFechaGeneracionDesc(documentoId).stream()
                .map(this::toView)
                .toList();
    }

    @Transactional(readOnly = true)
    public CuestionarioFidquestView getById(Long id) {
        CuestionarioFidquest cuestionario = cuestionarioRepository.findById(id != null ? id : 0L)
                .orElseThrow(() -> new IllegalArgumentException("Cuestionario FiDQuest no encontrado: " + id));
        return toView(cuestionario);
    }

    private String normalizarTitulo(String titulo, DocumentoFidquest documento) {
        if (StringUtils.hasText(titulo)) {
            return titulo.trim();
        }
        return "FiDQuest - " + (documento.getNombreOriginal() != null ? documento.getNombreOriginal() : "Documento");
    }

    private CuestionarioFidquestView toView(CuestionarioFidquest cuestionario) {
        return new CuestionarioFidquestView(
                cuestionario.getId(),
                cuestionario.getDocumento() != null ? cuestionario.getDocumento().getId() : null,
                cuestionario.getTitulo(),
                cuestionario.getDificultadObjetivo(),
                cuestionario.getTotalPreguntasObjetivo(),
                cuestionario.getTotalPreguntasGeneradas(),
                cuestionario.getActivo(),
                cuestionario.getFechaGeneracion()
        );
    }
}