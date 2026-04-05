package com.fadd.controller;

import com.fadd.dto.CreateHorarioTutoriaDTO;
import com.fadd.dto.CreateSolicitudTutoriaDTO;
import com.fadd.dto.HorarioTutoriaDTO;
import com.fadd.dto.SolicitudTutoriaDTO;
import com.fadd.service.TutoriaService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tutorias")
public class TutoriaController {

    private final TutoriaService tutoriaService;

    public TutoriaController(TutoriaService tutoriaService) {
        this.tutoriaService = tutoriaService;
    }

    // ===== Horarios =====

    @GetMapping("/horarios/asignatura/{asignaturaId}")
    public ResponseEntity<List<HorarioTutoriaDTO>> getHorariosByAsignatura(@PathVariable Long asignaturaId) {
        return ResponseEntity.ok(tutoriaService.getHorariosByAsignatura(asignaturaId));
    }

    @GetMapping("/horarios/mis-horarios")
    @PreAuthorize("hasAnyRole('PROFESOR', 'ADMIN')")
    public ResponseEntity<List<HorarioTutoriaDTO>> getMisHorarios(Authentication auth) {
        return ResponseEntity.ok(tutoriaService.getMisHorarios(auth.getName()));
    }

    @PostMapping("/horarios")
    @PreAuthorize("hasAnyRole('PROFESOR', 'ADMIN')")
    public ResponseEntity<HorarioTutoriaDTO> crearHorario(@Valid @RequestBody CreateHorarioTutoriaDTO dto,
                                                           Authentication auth) {
        return ResponseEntity.ok(tutoriaService.crearHorario(dto, auth.getName()));
    }

    @DeleteMapping("/horarios/{id}")
    @PreAuthorize("hasAnyRole('PROFESOR', 'ADMIN')")
    public ResponseEntity<Void> deleteHorario(@PathVariable Long id, Authentication auth) {
        tutoriaService.deleteHorario(id, auth.getName());
        return ResponseEntity.noContent().build();
    }

    // ===== Solicitudes =====

    @GetMapping("/solicitudes/mis-solicitudes")
    public ResponseEntity<List<SolicitudTutoriaDTO>> getMisSolicitudes(Authentication auth) {
        return ResponseEntity.ok(tutoriaService.getMisSolicitudes(auth.getName()));
    }

    @GetMapping("/solicitudes/mis-reuniones")
    @PreAuthorize("hasAnyRole('PROFESOR', 'ADMIN')")
    public ResponseEntity<List<SolicitudTutoriaDTO>> getSolicitudesByProfesor(Authentication auth) {
        return ResponseEntity.ok(tutoriaService.getSolicitudesByProfesor(auth.getName()));
    }

    @GetMapping("/solicitudes/horario/{horarioId}")
    @PreAuthorize("hasAnyRole('PROFESOR', 'ADMIN')")
    public ResponseEntity<List<SolicitudTutoriaDTO>> getSolicitudesByHorario(@PathVariable Long horarioId) {
        return ResponseEntity.ok(tutoriaService.getSolicitudesByHorario(horarioId));
    }

    @GetMapping("/solicitudes/asignatura/{asignaturaId}")
    @PreAuthorize("hasAnyRole('PROFESOR', 'ADMIN')")
    public ResponseEntity<List<SolicitudTutoriaDTO>> getSolicitudesByAsignatura(@PathVariable Long asignaturaId) {
        return ResponseEntity.ok(tutoriaService.getSolicitudesByAsignatura(asignaturaId));
    }

    @PostMapping("/solicitudes")
    public ResponseEntity<SolicitudTutoriaDTO> solicitarTutoria(@Valid @RequestBody CreateSolicitudTutoriaDTO dto,
                                                                 Authentication auth) {
        return ResponseEntity.ok(tutoriaService.solicitarTutoria(dto, auth.getName()));
    }

    @PatchMapping("/solicitudes/{id}/confirmar")
    @PreAuthorize("hasAnyRole('PROFESOR', 'ADMIN')")
    public ResponseEntity<SolicitudTutoriaDTO> confirmarSolicitud(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(tutoriaService.confirmarSolicitud(id, auth.getName()));
    }

    @PatchMapping("/solicitudes/{id}/cancelar")
    public ResponseEntity<SolicitudTutoriaDTO> cancelarSolicitud(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(tutoriaService.cancelarSolicitud(id, auth.getName()));
    }
}
