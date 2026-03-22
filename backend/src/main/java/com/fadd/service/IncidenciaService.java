package com.fadd.service;

import com.fadd.dto.*;
import com.fadd.models.*;
import com.fadd.repository.*;
import com.fadd.security.InputSanitizer;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class IncidenciaService {

    private final IncidenciaRepository incidenciaRepository;
    private final IncidenciaComentarioRepository comentarioRepository;
    private final IncidenciaAdjuntoRepository adjuntoRepository;
    private final PersonaRepository personaRepository;

    public IncidenciaService(IncidenciaRepository incidenciaRepository,
                             IncidenciaComentarioRepository comentarioRepository,
                             IncidenciaAdjuntoRepository adjuntoRepository,
                             PersonaRepository personaRepository) {
        this.incidenciaRepository = incidenciaRepository;
        this.comentarioRepository = comentarioRepository;
        this.adjuntoRepository = adjuntoRepository;
        this.personaRepository = personaRepository;
    }

    public List<IncidenciaDTO> findAll() {
        return incidenciaRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<IncidenciaDTO> findByCreador(String username) {
        Persona creador = personaRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        return incidenciaRepository.findByCreadorIdOrderByCreatedAtDesc(creador.getId())
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public IncidenciaDTO findById(Long id) {
        Incidencia i = incidenciaRepository.findById(id != null ? id : 0L)
                .orElseThrow(() -> new RuntimeException("Incidencia no encontrada con id: " + id));
        return toDTO(i);
    }

    @Transactional
    public IncidenciaDTO create(CreateIncidenciaDTO dto, String username) {
        Persona creador = personaRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado: " + username));

        Incidencia inc = new Incidencia();
        inc.setTitulo(InputSanitizer.sanitize(dto.getTitulo()));
        inc.setDescripcion(InputSanitizer.sanitize(dto.getDescripcion()));
        inc.setPriority(dto.getPriority() != null ? dto.getPriority() : Incidencia.Priority.MEDIA);
        inc.setStatus(Incidencia.Status.ABIERTA);
        inc.setEtiquetas(InputSanitizer.sanitize(dto.getEtiquetas()));
        inc.setCreador(creador);

        Incidencia saved = incidenciaRepository.save(inc);
        return toDTO(saved);
    }

    @Transactional
    public IncidenciaDTO addComentario(Long incidenciaId, String comentarioText, String username) {
        Incidencia i = incidenciaRepository.findById(incidenciaId)
                .orElseThrow(() -> new RuntimeException("Incidencia no encontrada"));
        Persona creador = personaRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        IncidenciaComentario comentario = new IncidenciaComentario();
        comentario.setComentario(InputSanitizer.sanitize(comentarioText));
        comentario.setCreador(creador);
        comentario.setIncidencia(i);
        comentarioRepository.save(comentario);

        return toDTO(incidenciaRepository.save(i));
    }

    @Transactional
    public IncidenciaDTO updateStatus(Long id, Incidencia.Status status) {
        Incidencia i = incidenciaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Incidencia no encontrada"));
        i.setStatus(status);
        return toDTO(incidenciaRepository.save(i));
    }

    @Transactional
    public IncidenciaDTO updatePriority(Long id, Incidencia.Priority priority) {
        Incidencia i = incidenciaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Incidencia no encontrada"));
        i.setPriority(priority);
        return toDTO(incidenciaRepository.save(i));
    }

    @Transactional
    public IncidenciaDTO updateTags(Long id, String tags) {
        Incidencia i = incidenciaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Incidencia no encontrada"));
        i.setEtiquetas(InputSanitizer.sanitize(tags));
        return toDTO(incidenciaRepository.save(i));
    }

    @Transactional
    public IncidenciaDTO addAdjunto(Long incidenciaId, String url, String filename) {
        Incidencia i = incidenciaRepository.findById(incidenciaId)
                .orElseThrow(() -> new RuntimeException("Incidencia no encontrada"));
        IncidenciaAdjunto adj = new IncidenciaAdjunto();
        adj.setUrl(InputSanitizer.sanitizeUrl(url));
        adj.setNombreArchivo(InputSanitizer.sanitize(filename));
        adj.setIncidencia(i);
        adjuntoRepository.save(adj);
        return toDTO(incidenciaRepository.save(i));
    }

    private IncidenciaDTO toDTO(Incidencia inc) {
        IncidenciaDTO dto = new IncidenciaDTO();
        dto.setId(inc.getId());
        dto.setTitulo(inc.getTitulo());
        dto.setDescripcion(inc.getDescripcion());
        dto.setStatus(inc.getStatus());
        dto.setPriority(inc.getPriority());
        dto.setEtiquetas(inc.getEtiquetas());
        dto.setCreadorId(inc.getCreador().getId());
        dto.setCreadorNombre(inc.getCreador().getNombreCompleto());
        dto.setCreadorUsername(inc.getCreador().getUsername());
        dto.setCreatedAt(inc.getCreatedAt());
        dto.setUpdatedAt(inc.getUpdatedAt());

        List<IncidenciaComentarioDTO> coms = inc.getComentarios().stream().map(c -> {
            IncidenciaComentarioDTO cDto = new IncidenciaComentarioDTO();
            cDto.setId(c.getId());
            cDto.setComentario(c.getComentario());
            cDto.setCreadorId(c.getCreador().getId());
            cDto.setCreadorNombre(c.getCreador().getNombreCompleto());
            cDto.setCreatedAt(c.getCreatedAt());
            return cDto;
        }).collect(Collectors.toList());
        dto.setComentarios(coms);

        List<IncidenciaAdjuntoDTO> adjs = inc.getAdjuntos().stream().map(a -> {
            IncidenciaAdjuntoDTO aDto = new IncidenciaAdjuntoDTO();
            aDto.setId(a.getId());
            aDto.setUrl(a.getUrl());
            aDto.setNombreArchivo(a.getNombreArchivo());
            return aDto;
        }).collect(Collectors.toList());
        dto.setAdjuntos(adjs);

        return dto;
    }
}
