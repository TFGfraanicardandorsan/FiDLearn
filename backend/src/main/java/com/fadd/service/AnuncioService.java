package com.fadd.service;

import com.fadd.models.Anuncio;
import com.fadd.models.Asignatura;
import com.fadd.models.Persona;
import com.fadd.dto.AnuncioDTO;
import com.fadd.repository.AnuncioRepository;
import com.fadd.repository.AsignaturaRepository;
import com.fadd.repository.PersonaRepository;
import com.fadd.security.InputSanitizer;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AnuncioService {

    private final AnuncioRepository anuncioRepository;
    private final AsignaturaRepository asignaturaRepository;
    private final PersonaRepository personaRepository;

    @Autowired
    private NotificationService notificationService;

    public AnuncioService(AnuncioRepository anuncioRepository,
                          AsignaturaRepository asignaturaRepository,
                          PersonaRepository personaRepository) {
        this.anuncioRepository = anuncioRepository;
        this.asignaturaRepository = asignaturaRepository;
        this.personaRepository = personaRepository;
    }

    public List<AnuncioDTO> findByAsignatura(Long asignaturaId) {
        return anuncioRepository.findByAsignaturaIdOrderByFechaCreacionDesc(asignaturaId)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public AnuncioDTO findById(Long id) {
        return toDTO(anuncioRepository.findById(id != null ? id : 0L)
                .orElseThrow(() -> new RuntimeException("Anuncio no encontrado")));
    }

    @Transactional
    public AnuncioDTO create(AnuncioDTO dto, String username) {
        Asignatura asignatura = asignaturaRepository.findById(dto.getAsignaturaId() != null ? dto.getAsignaturaId() : 0L)
                .orElseThrow(() -> new RuntimeException("Asignatura no encontrada"));
        Persona autor = personaRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        Anuncio a = new Anuncio();
        a.setTitulo(InputSanitizer.sanitize(dto.getTitulo()));
        a.setContenido(InputSanitizer.sanitize(dto.getContenido()));
        a.setImportante(dto.getImportante() != null ? dto.getImportante() : false);
        a.setFechaCreacion(LocalDateTime.now());
        a.setAsignatura(asignatura);
        a.setAutor(autor);

        AnuncioDTO result = toDTO(anuncioRepository.save(a));
        // Notificar a los estudiantes de la asignatura
        for (Persona estudiante : asignatura.getEstudiantes()) {
            notificationService.notifyContentAdded(estudiante.getEmail(), asignatura.getNombre(), dto.getTitulo());
        }
        return result;
    }

    @Transactional
    public void delete(Long id) {
        if (!anuncioRepository.existsById(id != null ? id : 0L))
            throw new RuntimeException("Anuncio no encontrado");
        anuncioRepository.deleteById(id != null ? id : 0L);
    }

    private AnuncioDTO toDTO(Anuncio a) {
        AnuncioDTO dto = new AnuncioDTO();
        dto.setId(a.getId());
        dto.setTitulo(a.getTitulo());
        dto.setContenido(a.getContenido());
        dto.setFechaCreacion(a.getFechaCreacion().toString());
        dto.setImportante(a.getImportante());
        dto.setAsignaturaId(a.getAsignatura().getId());
        dto.setAsignaturaNombre(a.getAsignatura().getNombre());
        dto.setAutorId(a.getAutor().getId());
        dto.setAutorNombre(a.getAutor().getNombreCompleto());
        return dto;
    }
}
