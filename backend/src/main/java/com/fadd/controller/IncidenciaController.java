package com.fadd.controller;

import com.fadd.dto.CreateIncidenciaDTO;
import com.fadd.dto.IncidenciaDTO;
import com.fadd.models.Incidencia;
import com.fadd.service.IncidenciaService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/incidencias")
public class IncidenciaController {

    private final IncidenciaService incidenciaService;

    public IncidenciaController(IncidenciaService incidenciaService) {
        this.incidenciaService = incidenciaService;
    }

    @GetMapping
    public ResponseEntity<List<IncidenciaDTO>> getAll(Authentication auth) {
        if (auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"))) {
            return ResponseEntity.ok(incidenciaService.findAll());
        }
        return ResponseEntity.ok(incidenciaService.findByCreador(auth.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<IncidenciaDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(incidenciaService.findById(id));
    }

    @PostMapping
    public ResponseEntity<IncidenciaDTO> create(@Valid @RequestBody CreateIncidenciaDTO dto, Authentication auth) {
        return ResponseEntity.ok(incidenciaService.create(dto, auth.getName()));
    }

    @PostMapping("/{id}/comentarios")
    public ResponseEntity<IncidenciaDTO> addComentario(@PathVariable Long id, @RequestBody Map<String, String> payload, Authentication auth) {
        String comentario = payload.get("comentario");
        return ResponseEntity.ok(incidenciaService.addComentario(id, comentario, auth.getName()));
    }

    @PostMapping("/{id}/adjuntos")
    public ResponseEntity<IncidenciaDTO> addAdjunto(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        String url = payload.get("url");
        String filename = payload.get("filename");
        return ResponseEntity.ok(incidenciaService.addAdjunto(id, url, filename));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}/status")
    public ResponseEntity<IncidenciaDTO> updateStatus(@PathVariable Long id, @RequestParam Incidencia.Status status) {
        return ResponseEntity.ok(incidenciaService.updateStatus(id, status));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}/priority")
    public ResponseEntity<IncidenciaDTO> updatePriority(@PathVariable Long id, @RequestParam Incidencia.Priority priority) {
        return ResponseEntity.ok(incidenciaService.updatePriority(id, priority));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}/tags")
    public ResponseEntity<IncidenciaDTO> updateTags(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        String tags = payload.get("tags");
        return ResponseEntity.ok(incidenciaService.updateTags(id, tags));
    }
}
