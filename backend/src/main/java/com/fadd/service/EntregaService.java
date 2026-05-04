package com.fadd.service;

import com.fadd.models.Entrega;
import com.fadd.models.Persona;
import com.fadd.models.Tarea;
import com.fadd.dto.EntregaDTO;
import com.fadd.repository.EntregaRepository;
import com.fadd.repository.PersonaRepository;
import com.fadd.repository.TareaRepository;
import com.fadd.security.InputSanitizer;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class EntregaService {

    private final EntregaRepository entregaRepository;
    private final TareaRepository tareaRepository;
    private final PersonaRepository personaRepository;
    private final LogroService logroService;

    @Autowired
    private NotificationService notificationService;

    public EntregaService(EntregaRepository entregaRepository,
                          TareaRepository tareaRepository,
                          PersonaRepository personaRepository,
                          LogroService logroService) {
        this.entregaRepository = entregaRepository;
        this.tareaRepository = tareaRepository;
        this.personaRepository = personaRepository;
        this.logroService = logroService;
    }

    public List<EntregaDTO> findByTarea(Long tareaId) {
        return entregaRepository.findByTareaId(tareaId)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<EntregaDTO> findByEstudiante(String username) {
        return entregaRepository.findByEstudianteUsername(username)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Transactional
    public EntregaDTO submit(EntregaDTO dto, String username) {
        Tarea tarea = tareaRepository.findById(dto.getTareaId() != null ? dto.getTareaId() : 0L)
                .orElseThrow(() -> new RuntimeException("Tarea no encontrada"));
        Persona estudiante = personaRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        // Check if already submitted
        entregaRepository.findByTareaIdAndEstudianteId(tarea.getId(), estudiante.getId())
                .ifPresent(e -> { throw new RuntimeException("Ya has enviado una entrega para esta tarea"); });

        Entrega e = new Entrega();
        e.setContenido(InputSanitizer.sanitize(dto.getContenido()));
        e.setUrlAdjunto(InputSanitizer.sanitizeUrl(dto.getUrlAdjunto()));
        e.setFechaEntrega(LocalDateTime.now());
        e.setTarea(tarea);
        e.setEstudiante(estudiante);

        Entrega saved = entregaRepository.save(e);
        // Notificar al estudiante
        notificationService.notifyMaterialUploaded(estudiante.getEmail(), tarea.getAsignatura().getNombre(), tarea.getTitulo());

        // Achievements: first submission and milestones
        try {
            logroService.otorgarLogro(estudiante.getId(), "PRIMERA_ENTREGA");
            long total = entregaRepository.countByEstudianteId(estudiante.getId());
            if (total >= 5) logroService.otorgarLogro(estudiante.getId(), "CINCO_ENTREGAS");
            if (total >= 10) logroService.otorgarLogro(estudiante.getId(), "DIEZ_ENTREGAS");
            if (total >= 20) logroService.otorgarLogro(estudiante.getId(), "VEINTE_ENTREGAS");
        } catch (Exception ex) {
            // don't break submission on achievement errors
        }

        return toDTO(saved);
    }

    /** Instructor grades a submission */
    @Transactional
    public EntregaDTO calificar(Long entregaId, Double calificacion, String comentario) {
        Entrega e = entregaRepository.findById(entregaId != null ? entregaId : 0L)
                .orElseThrow(() -> new RuntimeException("Entrega no encontrada"));
        e.setCalificacion(calificacion);
        e.setComentarioProfesor(InputSanitizer.sanitize(comentario));
        Entrega saved = entregaRepository.save(e);
        // Notificar calificación
        notificationService.notifyGrade(e.getEstudiante().getEmail(), e.getTarea().getAsignatura().getNombre(), e.getTarea().getTitulo(), String.valueOf(calificacion));

        // If perfect score, award nota/perfect and check triple perfects
        try {
            Double max = e.getTarea().getPuntuacionMaxima();
            if (calificacion != null && max != null && Double.compare(calificacion, max) == 0) {
                logroService.otorgarLogro(e.getEstudiante().getId(), "NOTA_PERFECTA");
                long perfects = entregaRepository.countByEstudianteIdAndCalificacion(e.getEstudiante().getId(), max);
                if (perfects >= 3) logroService.otorgarLogro(e.getEstudiante().getId(), "TRES_SOBRESALIENTES");
            }
        } catch (Exception ex) {
            // ignore achievement errors
        }

        return toDTO(saved);
    }

    private EntregaDTO toDTO(Entrega e) {
        EntregaDTO dto = new EntregaDTO();
        dto.setId(e.getId());
        dto.setContenido(e.getContenido());
        dto.setUrlAdjunto(e.getUrlAdjunto());
        dto.setFechaEntrega(e.getFechaEntrega().toString());
        dto.setCalificacion(e.getCalificacion());
        dto.setComentarioProfesor(e.getComentarioProfesor());
        dto.setTareaId(e.getTarea().getId());
        dto.setTareaTitulo(e.getTarea().getTitulo());
        dto.setEstudianteId(e.getEstudiante().getId());
        dto.setEstudianteNombre(e.getEstudiante().getNombreCompleto());
        return dto;
    }
}
