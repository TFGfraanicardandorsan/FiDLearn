package com.fadd.service;

import com.fadd.models.Anuncio;
import com.fadd.models.Asignatura;
import com.fadd.models.Grado;
import com.fadd.models.Persona;
import com.fadd.models.Grupo;
import com.fadd.dto.AnuncioDTO;
import com.fadd.repository.AnuncioRepository;
import com.fadd.repository.AsignaturaRepository;
import com.fadd.repository.PersonaRepository;
import com.fadd.repository.GrupoRepository;
import com.fadd.repository.GradoRepository;

import com.fadd.security.InputSanitizer;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.HashSet;
import java.util.ArrayList;
import java.util.Collections;
import java.util.stream.Collectors;

@Service
public class AnuncioService {

    private final AnuncioRepository anuncioRepository;
    private final AsignaturaRepository asignaturaRepository;
    private final PersonaRepository personaRepository;
    private final GrupoRepository grupoRepository;
    private final GradoRepository gradoRepository;
    private final NotificacionService notificacionService;

    public AnuncioService(AnuncioRepository anuncioRepository,
                          AsignaturaRepository asignaturaRepository,
                          PersonaRepository personaRepository,
                          GrupoRepository grupoRepository,
                          GradoRepository gradoRepository,
                          NotificacionService notificacionService) {
        this.anuncioRepository = anuncioRepository;
        this.asignaturaRepository = asignaturaRepository;
        this.personaRepository = personaRepository;
        this.gradoRepository = gradoRepository;
        this.grupoRepository = grupoRepository;
        this.notificacionService = notificacionService;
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
        Persona autor = personaRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        // Validación de permisos y destinatarios
        boolean esAdmin = autor.getRole() == com.fadd.models.Usuarios.Role.ROLE_ADMIN;
        boolean esProfesor = autor.getRole() == com.fadd.models.Usuarios.Role.ROLE_PROFESOR;

        Anuncio a = new Anuncio();
        a.setTitulo(InputSanitizer.sanitize(dto.getTitulo()));
        a.setContenido(InputSanitizer.sanitize(dto.getContenido()));
        a.setImportante(dto.getImportante() != null ? dto.getImportante() : false);
        a.setFechaCreacion(LocalDateTime.now());
        a.setAutor(autor);

        // Anuncio general (para todos)
        if (dto.getEsGeneral() != null && dto.getEsGeneral()) {
            if (!esAdmin) {
                throw new RuntimeException("Solo los administradores pueden enviar anuncios generales");
            }
            a.setEsGeneral(true);
        }
        // Anuncio para grado
        else if (dto.getGradoId() != null) {
            Grado grado = gradoRepository.findById(dto.getGradoId())
                    .orElseThrow(() -> new RuntimeException("Grado no encontrado"));
            // Solo el coordinador del grado o admin puede enviar
            if (!esAdmin && (grado.getCoordinador() == null || !grado.getCoordinador().getId().equals(autor.getId()))) {
                throw new RuntimeException("Solo el coordinador del grado o admin puede enviar anuncios a este grado");
            }
            a.setGrado(grado);
        }
        // Anuncio para asignatura
        else if (dto.getAsignaturaId() != null) {
            Asignatura asignatura = asignaturaRepository.findById(dto.getAsignaturaId())
                    .orElseThrow(() -> new RuntimeException("Asignatura no encontrada"));
            // Solo el coordinador de la asignatura, profesor de la asignatura o admin puede enviar
            boolean esCoordinador = asignatura.getCoordinador() != null && asignatura.getCoordinador().getId().equals(autor.getId());
            // Aquí podrías agregar lógica para verificar si el autor es profesor de la asignatura
            if (!esAdmin && !esCoordinador) {
                throw new RuntimeException("Solo el coordinador de la asignatura o admin puede enviar anuncios a esta asignatura");
            }
            a.setAsignatura(asignatura);
        }
        // Anuncio para grupo
        else if (dto.getGrupoId() != null) {
            Grupo grupo = grupoRepository.findById(dto.getGrupoId())
                    .orElseThrow(() -> new RuntimeException("Grupo no encontrado"));
            Asignatura asignatura = grupo.getAsignatura();
            boolean esCoordinador = asignatura.getCoordinador() != null && asignatura.getCoordinador().getId().equals(autor.getId());
            if (!esAdmin && !esCoordinador) {
                throw new RuntimeException("Solo el coordinador de la asignatura o admin puede enviar anuncios a este grupo");
            }
            a.setGrupo(grupo);
        } else {
            throw new RuntimeException("Debe especificar un destinatario válido para el anuncio");
        }

        AnuncioDTO result = toDTO(anuncioRepository.save(a));

        // Notificaciones automáticas según el destinatario (batch)
        if (a.getEsGeneral() != null && a.getEsGeneral()) {
            // Notificar a todos los usuarios (excepto el autor)
            List<Persona> recipients = personaRepository.findAll().stream()
                    .filter(u -> !u.getId().equals(autor.getId()))
                    .collect(Collectors.toList());
            notificacionService.crearNotificaciones(recipients, "Nuevo anuncio general", a.getTitulo(), "ANUNCIO", null);
        } else if (a.getGrado() != null) {
            Grado grado = a.getGrado();
            // Estudiantes y profesores de las asignaturas del grado
            List<Asignatura> asignaturas = asignaturaRepository.findByGradoId(grado.getId());
            Set<Persona> recipientsSet = new HashSet<>();
            for (Asignatura as : asignaturas) {
                recipientsSet.addAll(as.getEstudiantes());
                recipientsSet.addAll(as.getProfesores());
            }
            if (grado.getCoordinador() != null) recipientsSet.add((Persona) grado.getCoordinador());
            List<Persona> recipients = recipientsSet.stream().filter(u -> !u.getId().equals(autor.getId())).collect(Collectors.toList());
            notificacionService.crearNotificaciones(recipients, "Nuevo anuncio para tu grado", a.getTitulo(), "ANUNCIO", null);
        } else if (a.getAsignatura() != null) {
            Asignatura asig = a.getAsignatura();
            Set<Persona> recipientsSet = new HashSet<>();
            recipientsSet.addAll(asig.getEstudiantes());
            recipientsSet.addAll(asig.getProfesores());
            if (asig.getCoordinador() != null) recipientsSet.add((Persona) asig.getCoordinador());
            List<Persona> recipients = recipientsSet.stream().filter(u -> !u.getId().equals(autor.getId())).collect(Collectors.toList());
            notificacionService.crearNotificaciones(recipients, "Nuevo anuncio en tu asignatura", a.getTitulo(), "ANUNCIO", null);
        } else if (a.getGrupo() != null) {
            List<Persona> recipients = a.getGrupo().getMiembros().stream().filter(u -> !u.getId().equals(autor.getId())).collect(Collectors.toList());
            notificacionService.crearNotificaciones(recipients, "Nuevo anuncio en tu grupo", a.getTitulo(), "ANUNCIO", null);
        }
        return result;
    }

    /**
     * Devuelve todos los anuncios relevantes para el usuario (general, grados, asignaturas, grupos)
     */
    public List<AnuncioDTO> findAllForUser(String username) {
        Persona user = personaRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        // General
        List<Anuncio> generales = anuncioRepository.findByEsGeneralTrueOrderByFechaCreacionDesc();

        // Grados
        List<Anuncio> gradoAnuncios = Collections.emptyList();
        if (user.getGrado() != null) {
            Long gid = user.getGrado().getId();
            gradoAnuncios = anuncioRepository.findByGradoIdInOrderByFechaCreacionDesc(Collections.singletonList(gid));
        }

        // Asignaturas (estudiante o profesor)
        var asignaturaIds = new HashSet<Long>();
        user.getAsignaturasInscritas().forEach(asig -> asignaturaIds.add(asig.getId()));
        user.getAsignaturasComoProfesor().forEach(asig -> asignaturaIds.add(asig.getId()));
        List<Anuncio> asignaturaAnuncios = asignaturaIds.isEmpty() ? Collections.emptyList() :
            anuncioRepository.findByAsignaturaIdInOrderByFechaCreacionDesc(new ArrayList<>(asignaturaIds));

        // Grupos (miembro)
        List<Grupo> grupos = grupoRepository.findByMiembros_Id(user.getId());
        var grupoIds = grupos.stream().map(Grupo::getId).collect(Collectors.toSet());
        List<Anuncio> grupoAnuncios = grupoIds.isEmpty() ? Collections.emptyList() :
            anuncioRepository.findByGrupoIdInOrderByFechaCreacionDesc(new ArrayList<>(grupoIds));

        // Merge
        java.util.Set<Long> seen = new java.util.HashSet<>();
        List<Anuncio> all = new java.util.ArrayList<>();
        for (Anuncio a : generales) if (seen.add(a.getId())) all.add(a);
        for (Anuncio a : gradoAnuncios) if (seen.add(a.getId())) all.add(a);
        for (Anuncio a : asignaturaAnuncios) if (seen.add(a.getId())) all.add(a);
        for (Anuncio a : grupoAnuncios) if (seen.add(a.getId())) all.add(a);
        all.sort((a, b) -> b.getFechaCreacion().compareTo(a.getFechaCreacion()));
        return all.stream().map(this::toDTO).collect(Collectors.toList());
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
        // Asignatura
        if (a.getAsignatura() != null) {
            dto.setAsignaturaId(a.getAsignatura().getId());
            dto.setAsignaturaNombre(a.getAsignatura().getNombre());
        }
        // Grado
        if (a.getGrado() != null) {
            dto.setGradoId(a.getGrado().getId());
            dto.setGradoNombre(a.getGrado().getNombre());
        }
        // Grupo
        if (a.getGrupo() != null) {
            dto.setGrupoId(a.getGrupo().getId());
            dto.setGrupoNombre(a.getGrupo().getNombre());
        }
        // General
        dto.setEsGeneral(a.getEsGeneral() != null && a.getEsGeneral());
        // Autor
        dto.setAutorId(a.getAutor().getId());
        dto.setAutorNombre(a.getAutor().getNombreCompleto());
        return dto;
    }
}
