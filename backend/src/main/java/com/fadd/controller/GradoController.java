package com.fadd.controller;

import com.fadd.dto.GradoDTO;
import com.fadd.service.GradoService;
import com.fadd.models.Asignatura;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/grados")
public class GradoController {

    private final GradoService gradoService;

    public GradoController(GradoService gradoService) {
        this.gradoService = gradoService;
    }

    @GetMapping
    public ResponseEntity<?> list(@RequestParam(value = "page", required = false) Integer page,
                                  @RequestParam(value = "size", required = false) Integer size) {
        if (page != null && size != null) {
            return ResponseEntity.ok(gradoService.findPage(page, size));
        }
        // return lightweight summary by default to avoid heavy queries
        return ResponseEntity.ok(gradoService.findAllSummary());
    }

    @GetMapping("/search")
    public ResponseEntity<?> search(@RequestParam(value = "q", required = false) String q,
                                    @RequestParam(value = "centro", required = false) String centro,
                                    @RequestParam(value = "page", required = false, defaultValue = "0") Integer page,
                                    @RequestParam(value = "size", required = false, defaultValue = "10") Integer size) {
        return ResponseEntity.ok(gradoService.search(q, centro, page, size));
    }

    @GetMapping("/centros")
    public ResponseEntity<java.util.List<String>> centros() {
        return ResponseEntity.ok(gradoService.getCentros());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<GradoDTO> create(@RequestBody GradoDTO dto) {
        return ResponseEntity.ok(gradoService.save(dto));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/{id}/asignaturas/{aid}")
    public ResponseEntity<GradoDTO> addAsignatura(@PathVariable Long id, @PathVariable("aid") Long asignaturaId) {
        return ResponseEntity.ok(gradoService.addAsignatura(id, asignaturaId));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/{id}/asignaturas")
    public ResponseEntity<GradoDTO> createAndAddAsignatura(@PathVariable Long id, @RequestBody Asignatura payload) {
        return ResponseEntity.ok(gradoService.createAndAddAsignatura(id, payload));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}/asignaturas/{aid}")
    public ResponseEntity<GradoDTO> removeAsignatura(@PathVariable Long id,
                                                     @PathVariable("aid") Long asignaturaId) {
        return ResponseEntity.ok(gradoService.removeAsignatura(id, asignaturaId));
    }

    @GetMapping("/{id}/asignaturas")
    public ResponseEntity<java.util.List<Asignatura>> listAsignaturas(@PathVariable Long id) {
        // convert set to list to evitar problemas de serialización
        return ResponseEntity.ok(new java.util.ArrayList<>(gradoService.getAsignaturas(id)));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/import-csv")
    public ResponseEntity<java.util.List<com.fadd.dto.GradoDTO>> importCsv(@RequestParam("file") MultipartFile file) throws Exception {
        return ResponseEntity.ok(gradoService.importCsv(file));
    }
}
