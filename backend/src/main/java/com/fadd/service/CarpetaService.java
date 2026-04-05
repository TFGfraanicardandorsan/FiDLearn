package com.fadd.service;

import com.fadd.models.Asignatura;
import com.fadd.models.Carpeta;
import com.fadd.models.Persona;
import com.fadd.dto.CarpetaDTO;
import com.fadd.repository.AsignaturaRepository;
import com.fadd.repository.CarpetaRepository;
import com.fadd.repository.PersonaRepository;
import com.fadd.security.InputSanitizer;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CarpetaService {

    private final CarpetaRepository carpetaRepository;
    private final AsignaturaRepository asignaturaRepository;
    private final PersonaRepository personaRepository;

    public CarpetaService(CarpetaRepository carpetaRepository,
                          AsignaturaRepository asignaturaRepository,
                          PersonaRepository personaRepository) {
        this.carpetaRepository = carpetaRepository;
        this.asignaturaRepository = asignaturaRepository;
        this.personaRepository = personaRepository;
    }

    public List<CarpetaDTO> findByAsignatura(Long asignaturaId) {
        return carpetaRepository.findByAsignaturaId(asignaturaId).stream()
                .map(this::toDTO).collect(Collectors.toList());
    }

    public List<CarpetaDTO> findRootByAsignatura(Long asignaturaId) {
        return carpetaRepository.findByAsignaturaIdAndPadreIsNull(asignaturaId).stream()
                .map(this::toDTO).collect(Collectors.toList());
    }

    public List<CarpetaDTO> findSubcarpetas(Long padreId) {
        return carpetaRepository.findByPadreId(padreId).stream()
                .map(this::toDTO).collect(Collectors.toList());
    }

    public CarpetaDTO findById(Long id) {
        return toDTO(carpetaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Carpeta no encontrada")));
    }

    /**
     * Crea una carpeta solo si el usuario es admin o profesor asignado a la asignatura.
     * @param dto CarpetaDTO
     * @param username nombre de usuario autenticado
     */
    @Transactional
    public CarpetaDTO create(CarpetaDTO dto, String username) {
        Asignatura asignatura = asignaturaRepository.findById(dto.getAsignaturaId())
                .orElseThrow(() -> new RuntimeException("Asignatura no encontrada"));
        Persona usuario = personaRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        boolean esAdmin = usuario.getRole() != null && usuario.getRole().name().equals("ROLE_ADMIN");
        boolean esProfesorAsignado = asignatura.getProfesores().stream().anyMatch(p -> p.getId().equals(usuario.getId()));
        if (!esAdmin && !esProfesorAsignado) {
            throw new RuntimeException("No autorizado: solo profesores asignados o admin pueden crear carpetas en esta asignatura");
        }
        Carpeta c = new Carpeta();
        c.setNombre(InputSanitizer.sanitize(dto.getNombre()));
        c.setAsignatura(asignatura);
        if (dto.getPadreId() != null) {
            Carpeta padre = carpetaRepository.findById(dto.getPadreId())
                    .orElseThrow(() -> new RuntimeException("Carpeta padre no encontrada"));
            c.setPadre(padre);
        }
        return toDTO(carpetaRepository.save(c));
    }

    @Transactional
    public CarpetaDTO update(Long id, CarpetaDTO dto) {
        Carpeta c = carpetaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Carpeta no encontrada"));
        c.setNombre(InputSanitizer.sanitize(dto.getNombre()));
        return toDTO(carpetaRepository.save(c));
    }

    @Transactional
    public void delete(Long id) {
        if (!carpetaRepository.existsById(id))
            throw new RuntimeException("Carpeta no encontrada");
        carpetaRepository.deleteById(id);
    }

    private CarpetaDTO toDTO(Carpeta c) {
        CarpetaDTO dto = new CarpetaDTO();
        dto.setId(c.getId());
        dto.setNombre(c.getNombre());
        dto.setAsignaturaId(c.getAsignatura().getId());
        dto.setAsignaturaNombre(c.getAsignatura().getNombre());
        dto.setPadreId(c.getPadre() != null ? c.getPadre().getId() : null);
        dto.setPadreNombre(c.getPadre() != null ? c.getPadre().getNombre() : null);
        return dto;
    }
}
