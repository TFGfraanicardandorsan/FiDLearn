package com.fadd.fidquest.service;

import com.fadd.fidquest.entity.CuestionarioFidquest;
import com.fadd.fidquest.entity.DocumentoFidquest;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

@Service
public class FidquestQuestionQueryBuilder {

    public String buildGameQuery(CuestionarioFidquest cuestionario) {
        if (cuestionario == null) {
            return "FiDQuest documento desconocido";
        }

        DocumentoFidquest documento = cuestionario.getDocumento();
        List<String> partes = new ArrayList<>();
        if (documento != null && StringUtils.hasText(documento.getNombreOriginal())) {
            partes.add(documento.getNombreOriginal());
        }
        if (documento != null && documento.getAsignatura() != null
                && StringUtils.hasText(documento.getAsignatura().getNombre())) {
            partes.add(documento.getAsignatura().getNombre());
        }
        if (StringUtils.hasText(cuestionario.getTitulo())) {
            partes.add(cuestionario.getTitulo());
        }

        if (partes.isEmpty()) {
            Long documentoId = documento != null ? documento.getId() : null;
            return "FiDQuest documento " + (documentoId != null ? documentoId : cuestionario.getId());
        }

        return String.join(" ", partes);
    }
}